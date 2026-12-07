/** Server-only orchestration: stored real quant evidence > Technical > Bear > Risk > Portfolio Manager > deterministic verdict. */
import {computeAndStore} from './quant.server';
import {buildQuantEvidence} from './evidence';
import {normalizePoints,} from './normalization';
import {runResearchAgent} from './agents';
import type {AgentOutput,ResearchSnapshot} from './contracts';
import {makeAgent,type Prior} from './llm-agents.server';
import {NotConnectedError} from './llm.server';
import {buildMacroEvidence,computeMacroRegime} from './macro-regime';
import {ALL_DIMENSIONS,bearFlags,capFromConfidence,coveredDimensions,decideVerdict,type Dimension} from './verdict';
import type {AgentRun,PipelineResponse,PipelineResult} from './pipeline-types';

const CACHE=new Map<string,{at:number;value:PipelineResult}>();
const TTL_MS=30*60_000;
const MISSING_FEEDS=['fundamentals (not connected)','valuation (not connected)','news / sentiment (not connected)'];

export async function runPipeline(symbol:string):Promise<PipelineResponse>{
  // Uses stored EODHD bars only (no provider call). The stock page loads and stores prices first.
  const q=await computeAndStore(symbol,false);
  if(!q.ok)return {ok:false,error:q.error==='Stock not stored'?'Open the stock page first so its real prices are stored.':q.error};
  const row=q.row;
  const cacheKey=`${symbol}|${row.calculation_date}`;const hit=CACHE.get(cacheKey);
  if(hit&&Date.now()-hit.at<TTL_MS)return {ok:true,result:hit.value};

  const ev=buildQuantEvidence(row);
  if(!ev.points.length)return {ok:false,error:'No verified price evidence available.'};
  const {ensureMacro}=await import('./riksbank.server');
  const macroObs=await ensureMacro();
  const regime=computeMacroRegime(macroObs);
  const macro=regime.status==='ready'?buildMacroEvidence(macroObs,regime):{points:[],items:[]};
  const extra:Dimension[]=macro.points.length?['macro']:[];
  const points=normalizePoints([...ev.points,...macro.points]);
  const allItems=[...ev.items,...macro.items];
  // Freeze the snapshot after fetching and calculating evidence, not before it exists.
  const asOf=new Date().toISOString();
  const snapshot:ResearchSnapshot={ticker:symbol,asOf,currency:row.currency,points,news:[],dataQuality:{missing:[...ev.skipped.map(s=>`${s} (insufficient history)`),...MISSING_FEEDS,...(macro.points.length?[]:['macro (no verified Riksbank data)'])],stale:[]}};

  const prior:Prior={};let model:string|null=null;const onModel=(m:string)=>{model=m;};
  const steps=[['technical_analyst','Technical analyst (bull case)'],['bear_case_analyst','Bear case'],['risk_manager','Risk manager'],['portfolio_manager','Portfolio manager']] as const;
  const agents:AgentRun[]=[];let llmUsed=false;let gatewayDown=false;
  for(const [id,label] of steps){
    if(gatewayDown){agents.push({id,label,state:'not_connected',reason:'AI gateway not configured'});continue;}
    try{
      const state=await runResearchAgent(makeAgent(id,()=>prior,onModel),snapshot);
      if(state.status==='ready'){
        const out:AgentOutput=state.data;llmUsed=true;agents.push({id,label,state:'ready',output:out});
        if(id==='technical_analyst')prior.bull=out;else if(id==='bear_case_analyst')prior.bear=out;else if(id==='risk_manager')prior.risk=out;
      }else agents.push({id,label,state:state.status,reason:state.reason});
    }catch(e){
      if(e instanceof NotConnectedError){gatewayDown=true;agents.push({id,label,state:'not_connected',reason:'AI gateway not configured (LOVABLE_API_KEY missing)'});}
      else{console.error('agent',id,symbol,e);agents.push({id,label,state:'insufficient_data',reason:e instanceof Error?e.message:'Agent failed'});}
    }
  }
  for(const [id,label] of [['fundamental_analyst','Fundamental analyst'],['sentiment_analyst','Sentiment analyst']] as const)
    agents.push({id,label,state:'not_connected',reason:'No real data feed connected for this dimension'});

  const flags=bearFlags({price_vs_sma50:row.price_vs_sma50,price_vs_sma200:row.price_vs_sma200,rsi14:row.rsi14,macd_histogram:row.macd_histogram,volatility_20d:row.volatility_20d,max_drawdown:row.max_drawdown,rs_3m:row.rs_3m,return_6m:row.return_6m,macro_regime:regime.regime});
  const pm=agents.find(a=>a.id==='portfolio_manager')?.output;
  const covered=coveredDimensions(row.quant_score!=null,extra);
  const d=decideVerdict({quantScore:row.quant_score,riskScore:row.risk_score,volatilityPct:row.volatility_20d,flags,covered,llmCap:pm?capFromConfidence(pm.confidence):null});
  const result:PipelineResult={symbol,asOf,calculationDate:row.calculation_date,model,verdict:d.verdict,finalScore:d.finalScore,quantScore:row.quant_score,penalty:d.penalty,riskAdjustment:d.riskAdjustment,notes:d.notes,flags,covered:d.coveredDimensions,missing:ALL_DIMENSIONS.filter(x=>!d.coveredDimensions.includes(x)),agents,evidence:allItems,llmUsed};
  if(llmUsed)CACHE.set(cacheKey,{at:Date.now(),value:result});
  return {ok:true,result};
}
