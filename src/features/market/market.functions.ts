import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';

const symbolSchema=z.string().regex(/^[A-Z0-9-]{1,15}\.[A-Z]{1,6}$/);
const REFRESH_MS=12*3600_000;

export type PriceBar={date:string;open:number|null;high:number|null;low:number|null;close:number;adjClose:number|null;volume:number|null};
export type PriceResult=
  |{ok:true;symbol:string;name:string;exchange:string;country:string;currency:string;source:'EODHD';series:PriceBar[];lastTradingDate:string;fetchedAt:string;quote:null|{price:number;change:number;changePct:number;asOf:string;status:'Delayed'};stored:boolean}
  |{ok:false;symbol:string;error:string};

// Signed-in only: the free EODHD plan has a small daily request budget.
export const getStockPrices=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({symbol:symbolSchema,quote:z.boolean().optional()}).parse(d)).handler(async({data}):Promise<PriceResult>=>{
  const symbol=data.symbol;
  const {fetchEod,fetchQuote,searchSymbols}=await import('./eodhd.server');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  try{
    let {data:stock}=await supabaseAdmin.from('stocks').select('ticker,name,country,currency,exchange').eq('ticker',symbol).maybeSingle();
    if(!stock){
      const [code,exchange]=symbol.split('.') as [string,string];
      const hits=await searchSymbols(code);
      const hit=hits.find(h=>h.Code.toUpperCase()===code&&h.Exchange.toUpperCase()===exchange);
      if(!hit)return {ok:false,symbol,error:'Symbol not found at EODHD'};
      const row={ticker:symbol,name:hit.Name,sector:'Unclassified',country:hit.Country,currency:hit.Currency,exchange:hit.Exchange,source:'EODHD',provider_symbols:{eodhd:symbol},is_demo:false};
      const {error}=await supabaseAdmin.from('stocks').upsert(row,{onConflict:'ticker'});if(error)throw error;
      stock={ticker:symbol,name:hit.Name,country:hit.Country,currency:hit.Currency,exchange:hit.Exchange};
    }
    const {data:latest}=await supabaseAdmin.from('price_history').select('fetched_at').eq('provider_symbol',symbol).eq('source','EODHD').order('fetched_at',{ascending:false}).limit(1).maybeSingle();
    let stored=false;
    if(!latest?.fetched_at||Date.now()-new Date(latest.fetched_at).getTime()>REFRESH_MS){
      const from=new Date(Date.now()-30*365*86400_000).toISOString().slice(0,10);
      const rows=await fetchEod(symbol,from);const fetchedAt=new Date().toISOString();
      // Only store bars EODHD actually returned with a close; nothing interpolated.
      const records=rows.filter(r=>typeof r.close==='number').map(r=>({ticker:symbol,provider_symbol:symbol,observed_at:`${r.date}T00:00:00Z`,open:r.open,high:r.high,low:r.low,close:r.close as number,adjusted_close:r.adjusted_close,volume:r.volume,currency:stock!.currency,source:'EODHD',period:'1d',adjustment_basis:'split_dividend_adjusted_close',fetched_at:fetchedAt,is_demo:false}));
      for(let i=0;i<records.length;i+=500){const {error}=await supabaseAdmin.from('price_history').upsert(records.slice(i,i+500),{onConflict:'provider_symbol,observed_at,source'});if(error)throw error;}
      stored=true;
    }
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
