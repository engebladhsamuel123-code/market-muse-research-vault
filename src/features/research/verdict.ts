/** Deterministic verdict. An LLM can only lower it, never raise it; hard limits are code, not prompts. */
export type Verdict='BUY'|'WATCH'|'AVOID'|'INSUFFICIENT_DATA';
export const VERDICT_ORDER:Record<Verdict,number>={INSUFFICIENT_DATA:-1,AVOID:0,WATCH:1,BUY:2};
export const VERDICT_RULES={buyAt:65,watchAt:50,penaltyPerSeverity:3,penaltyCap:30,riskAdjFactor:.4,maxVolatilityPct:80,
  /** BUY needs broad coverage and at least one fundamentals/valuation feed. */
  minDimensionsForBuy:3,requiresFundamentalsOrValuationForBuy:true} as const;
export const ALL_DIMENSIONS=['momentum','fundamentals','valuation','sentiment','macro','risk'] as const;
export type Dimension=(typeof ALL_DIMENSIONS)[number];
export type BearMetrics={price_vs_sma50:number|null;price_vs_sma200:number|null;rsi14:number|null;macd_histogram:number|null;volatility_20d:number|null;max_drawdown:number|null;rs_3m:number|null;return_6m:number|null;sentiment_shift?:number|null;sentiment_recent?:number|null;insider_net_90d?:number|null;macro_regime?:string|null};
export type Flag={id:string;text:string;severity:1|2|3|4};
const f=(id:string,text:string,severity:1|2|3|4):Flag=>({id,text,severity});
/** Rule-based bear case: always computed, so a model cannot talk it away. */
export function bearFlags(m:BearMetrics):Flag[]{
  const out:Flag[]=[];
  if(m.price_vs_sma200!=null&&m.price_vs_sma200<0)out.push(f('below_sma200','Price is below its 200-day average (long-term downtrend)',2));
  if(m.price_vs_sma50!=null&&m.price_vs_sma50>25)out.push(f('overextended','Price is far above its 50-day average (overextended, mean-reversion risk)',3));
  if(m.rsi14!=null&&m.rsi14>80)out.push(f('rsi_overbought','RSI above 80 (heavily overbought)',2));
  else if(m.rsi14!=null&&m.rsi14>70)out.push(f('rsi_high','RSI above 70 (overbought)',1));
  if(m.macd_histogram!=null&&m.macd_histogram<0)out.push(f('macd_negative','MACD histogram is negative (momentum fading)',1));
  if(m.volatility_20d!=null&&m.volatility_20d>60)out.push(f('high_vol','Very high 20-day volatility',2));
  if(m.max_drawdown!=null&&m.max_drawdown<-40)out.push(f('deep_drawdown','Deep drawdown in the available history',2));
  if(m.rs_3m!=null&&m.rs_3m<0)out.push(f('lags_benchmark','Lagging its benchmark over 3 months',2));
  if(m.return_6m!=null&&m.return_6m<-15)out.push(f('weak_6m','Down more than 15% over six months',2));
  if(m.sentiment_shift!=null&&m.sentiment_shift<-.2)out.push(f('sentiment_shift_negative','News sentiment has turned clearly more negative',2));
  if(m.sentiment_recent!=null&&m.sentiment_recent<-.2)out.push(f('sentiment_negative','Recent news sentiment is negative',2));
  if(m.insider_net_90d!=null&&m.insider_net_90d<0)out.push(f('insider_net_selling','Insiders were net sellers over the last 90 days',1));
  if(m.macro_regime==='headwind')out.push(f('macro_headwind','Macro environment is a headwind',1));
  return out;
}
export type Decision={verdict:Verdict;finalScore:number|null;penalty:number;riskAdjustment:number;notes:string[];coveredDimensions:Dimension[]};
const clamp=(v:number)=>Math.max(0,Math.min(100,v));
export function coveredDimensions(hasQuant:boolean,extra:Dimension[]=[]):Dimension[]{
  const s=new Set<Dimension>(extra);if(hasQuant){s.add('momentum');s.add('risk');}return [...s];
}
export function decideVerdict(i:{quantScore:number|null;riskScore:number|null;volatilityPct:number|null;flags:Flag[];covered:Dimension[];llmCap?:Verdict|null}):Decision{
  const R=VERDICT_RULES;const notes:string[]=[];
  if(i.quantScore==null)return {verdict:'INSUFFICIENT_DATA',finalScore:null,penalty:0,riskAdjustment:0,notes:['No Quant Score: not enough verified price history.'],coveredDimensions:i.covered};
  const penalty=Math.min(R.penaltyCap,R.penaltyPerSeverity*i.flags.reduce((s,x)=>s+x.severity,0));
  const riskAdj=i.riskScore==null?0:Math.max(0,50-i.riskScore)*R.riskAdjFactor;
  const finalScore=clamp(i.quantScore-penalty-riskAdj);
  let verdict:Verdict;
  if(i.volatilityPct!=null&&i.volatilityPct>R.maxVolatilityPct){verdict='AVOID';notes.push(`Hard limit: 20-day volatility above ${R.maxVolatilityPct}%.`);}
  else if(finalScore>=R.buyAt&&!i.flags.some(x=>x.severity>=4))verdict='BUY';
  else if(finalScore>=R.watchAt)verdict='WATCH';
  else verdict='AVOID';
  if(verdict==='BUY'&&i.covered.length<R.minDimensionsForBuy){
    verdict='WATCH';notes.push(`BUY needs real evidence in at least ${R.minDimensionsForBuy} of 6 dimensions; only ${i.covered.length} covered (${i.covered.join(', ')}). Fundamentals, valuation, sentiment and macro are not connected yet.`);
  }
  if(verdict==='BUY'&&R.requiresFundamentalsOrValuationForBuy&&!i.covered.some(d=>d==='fundamentals'||d==='valuation')){
    verdict='WATCH';notes.push('BUY needs real evidence for fundamentals or valuation; neither is covered.');
  }
  if(i.llmCap&&VERDICT_ORDER[i.llmCap]>=0&&VERDICT_ORDER[i.llmCap]<VERDICT_ORDER[verdict]){notes.push(`Portfolio-manager agent lowered ${verdict} to ${i.llmCap}.`);verdict=i.llmCap;}
  return {verdict,finalScore,penalty,riskAdjustment:riskAdj,notes,coveredDimensions:i.covered};
}
/** The PM agent's confidence can only cap the verdict. */
export function capFromConfidence(c:'low'|'medium'|'high'|'insufficient_data'):Verdict|null{return c==='insufficient_data'?'AVOID':c==='low'?'WATCH':null;}
