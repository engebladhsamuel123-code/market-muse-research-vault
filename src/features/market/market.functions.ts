import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {toEodhdSymbol} from './symbols';

const input=z.object({ticker:z.string().regex(/^[A-Z0-9-]{1,12}$/),currency:z.string().regex(/^[A-Z]{3}$/)});

// Signed-in only: the free EODHD plan has a small daily request budget.
export const getStockPrices=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>input.parse(d)).handler(async({data})=>{
  const {fetchEod,fetchQuote}=await import('./eodhd.server');
  const symbol=toEodhdSymbol(data.ticker,data.currency);
  try{
    const rows=await fetchEod(symbol);
    let quote:null|{price:number;change:number;changePct:number;asOf:string}=null;
    try{const q=await fetchQuote(symbol);if(typeof q.close==='number')quote={price:q.close,change:q.change,changePct:q.change_p,asOf:new Date(q.timestamp*1000).toISOString()};}catch{quote=null;}
    return {ok:true as const,symbol,currency:data.currency,source:'EODHD',series:rows.filter(r=>typeof r.adjusted_close==='number').map(r=>({date:r.date,close:r.adjusted_close})),quote};
  }catch(e){return {ok:false as const,symbol,error:e instanceof Error?e.message:'Price request failed'};}
});

export const checkMarketDataCredentials=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async()=>{
  const {fetchUser}=await import('./eodhd.server');
  try{const u=await fetchUser();return {ok:true as const,plan:u.subscriptionType,used:u.apiRequests,limit:u.dailyRateLimit,checkedAt:new Date().toISOString()};}
  catch(e){return {ok:false as const,error:e instanceof Error?e.message:'Check failed',checkedAt:new Date().toISOString()};}
});
