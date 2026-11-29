import {RSI,MACD} from 'technicalindicators';
// Deterministic quant engine. Inputs: real stored daily bars only. No interpolation, no AI numbers.
export const QUANT_ENGINE_VERSION='quant-v1';
export const QUANT_WEIGHTS={momentum:.25,trend:.25,relativeStrength:.20,risk:.15,technical:.15} as const;
export type Bar={date:string;close:number;adjClose:number|null};
export type QuantMetrics={return_1w:number|null;return_1m:number|null;return_3m:number|null;return_6m:number|null;return_1y:number|null;rs_1m:number|null;rs_3m:number|null;rs_6m:number|null;rs_1y:number|null;sma20:number|null;sma50:number|null;sma200:number|null;price_vs_sma20:number|null;price_vs_sma50:number|null;price_vs_sma200:number|null;rsi14:number|null;macd:number|null;macd_signal:number|null;macd_histogram:number|null;volatility_20d:number|null;volatility_60d:number|null;max_drawdown:number|null};
export type QuantScores={quant_score:number|null;momentum_score:number|null;trend_score:number|null;relative_strength_score:number|null;risk_score:number|null;technical_score:number|null};
export type QuantResult={calculation_date:string;latest_close:number;observations:number;history_start:string;metrics:QuantMetrics;scores:QuantScores;missing:string[];explanation:string};
const PERIODS=[['1w',7,5],['1m',30,10],['3m',91,20],['6m',182,30],['1y',365,50]] as const; // [label, calendar days, % move that maps to score 0/100]
const DAY=86400_000;
export const clamp=(v:number)=>Math.max(0,Math.min(100,v));
/** Linear map: 0% → 50, +scale% → 100, −scale% → 0. */
export const band=(pct:number,scale:number)=>clamp(50+50*pct/scale);
const r2=(v:number)=>Math.round(v*100)/100;
const avg=(xs:number[])=>xs.reduce((a,b)=>a+b,0)/xs.length;
function prices(bars:Bar[]){const useAdj=bars.every(b=>b.adjClose!=null);return bars.map(b=>useAdj?b.adjClose!:b.close);}
/** Close on the last bar at or before (lastDate − days); null if history doesn't reach back that far (gap > 7 days). */
function closeAt(bars:Bar[],px:number[],days:number):number|null{const last=bars[bars.length-1];if(!last)return null;const target=Date.parse(last.date+'T00:00:00Z')-days*DAY;for(let i=bars.length-1;i>=0;i--){const t=Date.parse(bars[i]!.date+'T00:00:00Z');if(t<=target)return target-t<=7*DAY?px[i]!:null;}return null;}
function periodReturn(bars:Bar[],px:number[],days:number){const base=closeAt(bars,px,days);const cur=px[px.length-1];return base&&cur!=null?(cur/base-1)*100:null;}
function sma(px:number[],n:number){return px.length>=n?avg(px.slice(-n)):null;}
function annVol(px:number[],n:number){if(px.length<n+1)return null;const s=px.slice(-(n+1));const rets=s.slice(1).map((v,i)=>Math.log(v/s[i]!));const m=avg(rets);return Math.sqrt(rets.reduce((a,v)=>a+(v-m)**2,0)/(rets.length-1))*Math.sqrt(252)*100;}
function maxDrawdown(px:number[]){let peak=-Infinity,dd=0;for(const p of px){peak=Math.max(peak,p);dd=Math.min(dd,(p/peak-1)*100);}return dd;}
export function calculateQuant(barsIn:Bar[],benchmarkIn?:{symbol:string;bars:Bar[]}|null):QuantResult{
  const bars=[...barsIn].filter(b=>Number.isFinite(b.close)&&b.close>0).sort((a,b)=>a.date.localeCompare(b.date));
  if(bars.length<2)throw new Error('At least two daily closes are required');
  const px=prices(bars);const missing:string[]=[];const last=px[px.length-1]!;
  const m={} as QuantMetrics;
  for(const [k,days] of PERIODS){const v=periodReturn(bars,px,days);m[`return_${k}`]=v;if(v==null)missing.push(`Insufficient history for ${k.toUpperCase()} return.`);}
  const bench=benchmarkIn?.bars.length?[...benchmarkIn.bars].sort((a,b)=>a.date.localeCompare(b.date)):null;const bpx=bench?prices(bench):null;
  for(const [k,days] of PERIODS.slice(1)){const key=`rs_${k}` as 'rs_1m'|'rs_3m'|'rs_6m'|'rs_1y';const own=m[`return_${k}`];if(!bench||!bpx){m[key]=null;missing.push(`No verified benchmark for ${k.toUpperCase()} relative strength.`);continue;}
    if(bench[bench.length-1]!.date!==bars[bars.length-1]!.date){m[key]=null;missing.push(`Benchmark's latest date doesn't match for ${k.toUpperCase()} relative strength.`);continue;}
    const b=periodReturn(bench,bpx,days);if(own==null||b==null){m[key]=null;missing.push(`Insufficient ${own==null?'':'benchmark '}history for ${k.toUpperCase()} relative strength.`);continue;}
    m[key]=own-b;}
  for(const n of [20,50,200] as const){const v=sma(px,n);m[`sma${n}`]=v;m[`price_vs_sma${n}`]=v?(last/v-1)*100:null;if(v==null)missing.push(`Insufficient history for SMA ${n} (needs ${n} closes, have ${px.length}).`);}
  m.rsi14=RSI.calculate({period:14,values:px}).at(-1)??null;if(m.rsi14==null)missing.push('Insufficient history for RSI 14 (needs 15 closes).');
  const md=MACD.calculate({values:px,fastPeriod:12,slowPeriod:26,signalPeriod:9,SimpleMAOscillator:false,SimpleMASignal:false}).at(-1);
  m.macd=md?.MACD??null;m.macd_signal=md?.signal??null;m.macd_histogram=md?.histogram??null;if(m.macd_signal==null)missing.push('Insufficient history for MACD signal (needs 34 closes).');
  m.volatility_20d=annVol(px,20);if(m.volatility_20d==null)missing.push('Insufficient history for 20-day volatility.');
  m.volatility_60d=annVol(px,60);if(m.volatility_60d==null)missing.push('Insufficient history for 60-day volatility.');
  m.max_drawdown=maxDrawdown(px);
  // Component scores: each the average of its available sub-scores; null when a required input is missing.
  const momParts=PERIODS.flatMap(([k,,s])=>{const v=m[`return_${k}`];return v==null?[]:[band(v,s)];});
  const momentum=m.return_3m!=null&&momParts.length>=3?avg(momParts):null;
  const trend=m.price_vs_sma20!=null&&m.price_vs_sma50!=null&&m.price_vs_sma200!=null?avg([band(m.price_vs_sma20,5),band(m.price_vs_sma50,10),band(m.price_vs_sma200,20)]):null;
  const rsParts=PERIODS.slice(1).flatMap(([k,,s])=>{const v=m[`rs_${k}` as 'rs_1m'|'rs_3m'|'rs_6m'|'rs_1y'];return v==null?[]:[band(v,s)];});
  const relative=rsParts.length>=2?avg(rsParts):null;
  // Lower volatility/drawdown → higher score. 10% vol → 100, 72.5% → 0; 0% drawdown → 100, −50% → 0.
  const risk=m.volatility_60d!=null?avg([clamp(100-(m.volatility_60d-10)*1.6),clamp(100+m.max_drawdown*2)]):null;
  // RSI best near 60 (healthy uptrend, not overbought); MACD histogram as % of price, ±1% → 0/100.
  const technical=m.rsi14!=null&&m.macd_histogram!=null?avg([clamp(100-Math.abs(m.rsi14-60)*2.5),band(m.macd_histogram/last*100,1)]):null;
  const comps={momentum,trend,relativeStrength:relative,risk,technical};
  if(momentum==null)missing.push('Momentum score unavailable: needs 3M return and at least three period returns.');
  if(trend==null)missing.push('Trend score unavailable: needs SMA 20, 50 and 200.');
  if(relative==null)missing.push('Relative strength score unavailable: needs at least two benchmark-relative returns.');
  if(risk==null)missing.push('Risk score unavailable: needs 60-day volatility.');
  if(technical==null)missing.push('Technical score unavailable: needs RSI 14 and MACD.');
  const all=Object.values(comps).every(v=>v!=null);
  const total=all?(Object.keys(QUANT_WEIGHTS) as (keyof typeof QUANT_WEIGHTS)[]).reduce((s,k)=>s+comps[k]!*QUANT_WEIGHTS[k],0):null;
  if(!all)missing.push('Quant Score unavailable: all five component scores are required.');
  const round=(v:number|null)=>v==null?null:r2(v);
  const metrics=Object.fromEntries(Object.entries(m).map(([k,v])=>[k,round(v)])) as QuantMetrics;
  const scores:QuantScores={quant_score:round(total),momentum_score:round(momentum),trend_score:round(trend),relative_strength_score:round(relative),risk_score:round(risk),technical_score:round(technical)};
  return {calculation_date:bars[bars.length-1]!.date,latest_close:r2(last),observations:bars.length,history_start:bars[0]!.date,metrics,scores,missing,explanation:explain(metrics,scores,benchmarkIn?.symbol)};
}
export function explain(m:QuantMetrics,s:QuantScores,benchmark?:string){
  const pos:string[]=[],neg:string[]=[];
  if(s.momentum_score!=null){if(s.momentum_score>=65)pos.push('strong medium-term momentum');else if(s.momentum_score<=35)neg.push('weak momentum');}
  if(m.price_vs_sma50!=null&&m.price_vs_sma200!=null){if(m.price_vs_sma50>0&&m.price_vs_sma200>0)pos.push('price above the 50/200-day moving averages');else if(m.price_vs_sma50<0&&m.price_vs_sma200<0)neg.push('price below the 50/200-day moving averages');}
  if(s.relative_strength_score!=null&&benchmark){if(s.relative_strength_score>=60)pos.push(`outperforming ${benchmark}`);else if(s.relative_strength_score<=40)neg.push(`underperforming ${benchmark}`);}
  if(m.volatility_60d!=null){if(m.volatility_60d>40)neg.push('elevated volatility');else if(m.volatility_60d<20)pos.push('low volatility');}
  if(m.max_drawdown!=null&&m.max_drawdown<-30)neg.push('a deep drawdown in the available history');
  if(m.rsi14!=null){if(m.rsi14>75)neg.push('overbought RSI');else if(m.rsi14<30)neg.push('oversold RSI');}
  if(m.macd_histogram!=null&&m.macd!=null&&m.macd_signal!=null){if(m.macd>m.macd_signal)pos.push('MACD above its signal line');else neg.push('MACD below its signal line');}
  const cap=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1);
  if(!pos.length&&!neg.length)return 'Metrics are broadly neutral.';
  if(!neg.length)return cap(pos.join(', '))+'.';
  if(!pos.length)return cap(neg.join(', '))+' weigh on the score.';
  return `${cap(pos.join(', '))}, but ${neg.join(', ')} ${neg.length>1?'are':'is'} reducing the score.`;
}
/** Verified EODHD benchmark per exchange. XACT-OMXS30.ST tracks the OMXS30 ESG index (SEK); verified via EODHD search. */
export function benchmarkFor(symbol:string){const ex=symbol.split('.')[1];return ex==='US'?'SPY.US':ex==='ST'?'XACT-OMXS30.ST':null;}
