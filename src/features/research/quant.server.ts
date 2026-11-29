import {supabaseAdmin} from '@/integrations/supabase/client.server';
import {ensureHistory} from '@/features/market/prices.server';
import {calculateQuant,benchmarkFor,QUANT_ENGINE_VERSION,type Bar} from './quant-engine';
// Funds used as benchmarks / market cards are not ranked as opportunities.
export const NON_STOCK_SYMBOLS=['SPY.US','QQQ.US','EWD.US','GLD.US','XACT-OMXS30.ST'];
async function storedBars(symbol:string):Promise<Bar[]>{
  const {data,error}=await supabaseAdmin.from('price_history').select('observed_at,close,adjusted_close').eq('provider_symbol',symbol).eq('source','EODHD').eq('is_demo',false).order('observed_at',{ascending:true}).limit(20000);
  if(error)throw error;return (data??[]).map(r=>({date:r.observed_at.slice(0,10),close:Number(r.close),adjClose:r.adjusted_close==null?null:Number(r.adjusted_close)}));
}
/** Calculates from stored real EODHD bars and upserts one row per stock per calculation date. refresh=false never calls EODHD. */
export async function computeAndStore(symbol:string,refresh:boolean){
  let currency:string;
  if(refresh){const h=await ensureHistory(symbol);if(!h.ok)return {ok:false as const,error:h.error};currency=h.stock.currency;}
  else{const {data}=await supabaseAdmin.from('stocks').select('currency').eq('ticker',symbol).maybeSingle();if(!data)return {ok:false as const,error:'Stock not stored'};currency=data.currency;}
  const bars=await storedBars(symbol);if(bars.length<2)return {ok:false as const,error:'Not enough stored price history'};
  const bSym=benchmarkFor(symbol);let benchmark:{symbol:string;bars:Bar[]}|null=null;
  if(bSym){try{if(refresh)await ensureHistory(bSym);const bb=await storedBars(bSym);if(bb.length)benchmark={symbol:bSym,bars:bb};}catch(e){console.error('benchmark',bSym,e);}}
  const r=calculateQuant(bars,benchmark);
  const row={stock_id:symbol,calculation_date:r.calculation_date,latest_close:r.latest_close,currency,...r.scores,...r.metrics,benchmark_symbol:benchmark?.symbol??null,observations:r.observations,history_start:r.history_start,missing:r.missing,explanation:r.explanation,methodology_version:QUANT_ENGINE_VERSION,source:'EODHD',calculated_at:new Date().toISOString()};
  const {error}=await supabaseAdmin.from('quant_metrics').upsert(row,{onConflict:'stock_id,calculation_date'});if(error)throw error;
  return {ok:true as const,row};
}
export async function storedStockSymbols(){
  const {data,error}=await supabaseAdmin.from('stocks').select('ticker').eq('is_demo',false).eq('source','EODHD');if(error)throw error;
  return (data??[]).map(d=>d.ticker).filter(t=>!NON_STOCK_SYMBOLS.includes(t));
}
