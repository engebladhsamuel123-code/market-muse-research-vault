import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import type {QuantMetrics,QuantScores} from './quant-engine';
export type QuantRow=QuantMetrics&QuantScores&{stock_id:string;calculation_date:string;latest_close:number|null;currency:string;benchmark_symbol:string|null;observations:number;history_start:string|null;missing:string[];explanation:string;methodology_version:string;calculated_at:string};
const num=(v:unknown)=>v==null?null:Number(v);
function toRow(r:Record<string,unknown>):QuantRow{const out:Record<string,unknown>={...r};for(const [k,v] of Object.entries(r))if(typeof v==='string'&&/^-?\d+(\.\d+)?$/.test(v)&&!['stock_id','calculation_date','currency'].includes(k))out[k]=num(v);out['missing']=Array.isArray(r['missing'])?r['missing']:[];return out as QuantRow;}
// Signed-in only: may refresh EODHD history, which has a small daily request budget.
export const getQuantAnalysis=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({symbol:z.string().regex(/^[A-Z0-9-]{1,15}\.[A-Z]{1,6}$/)}).parse(d)).handler(async({data})=>{
  const {computeAndStore}=await import('./quant.server');
  try{const r=await computeAndStore(data.symbol,true);return r.ok?{ok:true as const,row:toRow(r.row as unknown as Record<string,unknown>)}:{ok:false as const,error:r.error};}
  catch(e){console.error('getQuantAnalysis',data.symbol,e);return {ok:false as const,error:'Quant calculation failed'};}
});
/** Recalculates from stored bars only (no EODHD calls), then returns the latest row per stock. */
export const getQuantRanking=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async()=>{
  const {computeAndStore,storedStockSymbols}=await import('./quant.server');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  try{
    const symbols=await storedStockSymbols();
    for(const s of symbols){try{await computeAndStore(s,false);}catch(e){console.error('quant',s,e);}}
    const {data,error}=await supabaseAdmin.from('quant_metrics').select('*').in('stock_id',symbols).order('calculation_date',{ascending:false});if(error)throw error;
    const {data:names}=await supabaseAdmin.from('stocks').select('ticker,name,country').in('ticker',symbols);
    const seen=new Set<string>();const rows=(data??[]).filter(r=>!seen.has(r.stock_id)&&seen.add(r.stock_id)).map(r=>({...toRow(r as unknown as Record<string,unknown>),name:names?.find(n=>n.ticker===r.stock_id)?.name??r.stock_id,country:names?.find(n=>n.ticker===r.stock_id)?.country??''}));
    return {ok:true as const,ranked:rows.filter(r=>r.quant_score!=null).sort((a,b)=>b.quant_score!-a.quant_score!),insufficient:rows.filter(r=>r.quant_score==null)};
  }catch(e){console.error('getQuantRanking',e);return {ok:false as const,error:'Ranking could not be calculated'};}
});
