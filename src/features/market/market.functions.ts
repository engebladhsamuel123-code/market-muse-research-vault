import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';

const symbolSchema=z.string().regex(/^[A-Z0-9-]{1,15}\.[A-Z]{1,6}$/);

export type PriceBar={date:string;open:number|null;high:number|null;low:number|null;close:number;adjClose:number|null;volume:number|null};
export type PriceResult=
  |{ok:true;symbol:string;name:string;exchange:string;country:string;currency:string;source:'EODHD';series:PriceBar[];lastTradingDate:string;fetchedAt:string;quote:null|{price:number;change:number;changePct:number;asOf:string;status:'Delayed'};stored:boolean}
  |{ok:false;symbol:string;error:string};

// Signed-in only: the free EODHD plan has a small daily request budget.
export const getStockPrices=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({symbol:symbolSchema,quote:z.boolean().optional()}).parse(d)).handler(async({data}):Promise<PriceResult>=>{
  const symbol=data.symbol;
  const {fetchQuote}=await import('./eodhd.server');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  try{
    const {ensureHistory}=await import('./prices.server');
    const h=await ensureHistory(symbol);if(!h.ok)return {ok:false,symbol,error:h.error};const {stock,stored}=h;
    const {data:bars,error}=await supabaseAdmin.from('price_history').select('observed_at,open,high,low,close,adjusted_close,volume,fetched_at').eq('provider_symbol',symbol).eq('source','EODHD').order('observed_at',{ascending:true}).limit(20000);
    if(error)throw error;
    if(!bars?.length)return {ok:false,symbol,error:'EODHD returned no price history for this symbol'};
    let quote:Extract<PriceResult,{ok:true}>['quote']=null;
    if(data.quote!==false)try{const q=await fetchQuote(symbol);const p=Number(q.close);if(Number.isFinite(p)&&Number(q.timestamp)>0)quote={price:p,change:Number(q.change),changePct:Number(q.change_p),asOf:new Date(Number(q.timestamp)*1000).toISOString(),status:'Delayed'};}catch{quote=null;}
    const last=bars[bars.length-1]!;
    return {ok:true,symbol,name:stock.name,exchange:stock.exchange??'',country:stock.country,currency:stock.currency,source:'EODHD',stored,
      series:bars.map(b=>({date:b.observed_at.slice(0,10),open:b.open,high:b.high,low:b.low,close:b.close,adjClose:b.adjusted_close,volume:b.volume})),
      lastTradingDate:last.observed_at.slice(0,10),fetchedAt:bars.reduce((m,b)=>b.fetched_at&&b.fetched_at>m?b.fetched_at:m,''),quote};
  }catch(e){console.error('getStockPrices',symbol,e);return {ok:false,symbol,error:e instanceof Error?e.message:'Price request failed'};}
});

export const searchStocks=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({q:z.string().trim().min(2).max(40)}).parse(d)).handler(async({data})=>{
  const {searchSymbols}=await import('./eodhd.server');
  try{const hits=await searchSymbols(data.q);return {ok:true as const,results:hits.filter(h=>['Common Stock','Preferred Stock','ETF'].includes(h.Type)).map(h=>({symbol:`${h.Code}.${h.Exchange}`.toUpperCase(),name:h.Name,exchange:h.Exchange,currency:h.Currency,country:h.Country})).filter(h=>/^[A-Z0-9-]{1,15}\.[A-Z]{1,6}$/.test(h.symbol))};}
  catch(e){return {ok:false as const,error:e instanceof Error?e.message:'Search failed'};}
});

export const checkMarketDataCredentials=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async()=>{
  const {fetchUser}=await import('./eodhd.server');
  try{const u=await fetchUser();return {ok:true as const,plan:u.subscriptionType,used:u.apiRequests,limit:u.dailyRateLimit,checkedAt:new Date().toISOString()};}
  catch(e){return {ok:false as const,error:e instanceof Error?e.message:'Check failed',checkedAt:new Date().toISOString()};}
});
