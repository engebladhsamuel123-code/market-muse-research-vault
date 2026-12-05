const BASE='https://eodhd.com/api';
type Cached<T>={at:number;value:T};
const cache=new Map<string,Cached<unknown>>();
function key(){const k=process.env['EODHD_API_KEY'];if(!k)throw new Error('EODHD key is not configured');return k;}
async function getJson<T>(path:string,params:Record<string,string>,ttlMs:number):Promise<T>{
  const id=path+JSON.stringify(params);const hit=cache.get(id);
  if(hit&&Date.now()-hit.at<ttlMs)return hit.value as T;
  const apiKey=key();
   const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
   const {data:reserved,error:budgetError}=await supabaseAdmin.rpc('reserve_api_budget',{p_provider:'eodhd',p_cost:path==='/news'?5:1,p_limit:path==='/news'?15:20});
   if(budgetError)throw new Error('EODHD budget check unavailable');
   if(!reserved)throw new Error(path==='/news'?'News quota paused to preserve price-loading headroom':'Daily EODHD request limit reached');
   const qs=new URLSearchParams({...params,api_token:apiKey,fmt:'json'});
  const res=await fetch(`${BASE}${path}?${qs}`,{redirect:'manual'});
  if(!res.ok){const body=(await res.text()).slice(0,200);console.error(`EODHD ${path} failed [${res.status}]: ${body}`);throw new Error(res.status===402||res.status===429?'Daily EODHD request limit reached':res.status===401||res.status===403?'EODHD rejected the key or plan does not include this data':res.status===404?'Symbol not found at EODHD':`EODHD request failed (${res.status})`);}
  const value=await res.json() as T;cache.set(id,{at:Date.now(),value});return value;
}
export type EodRow={date:string;open:number|null;high:number|null;low:number|null;close:number|null;adjusted_close:number|null;volume:number|null};
export function fetchEod(symbol:string,from:string){return getJson<EodRow[]>(`/eod/${symbol}`,{period:'d',order:'a',from},6*3600_000);}
// EODHD "live" endpoint: 15–20 minute delayed quotes for stocks.
export type Quote={code:string;timestamp:number|string;close:number|string;change:number|string;change_p:number|string;previousClose:number|string};
export function fetchQuote(symbol:string){return getJson<Quote>(`/real-time/${symbol}`,{},5*60_000);}
export type SearchHit={Code:string;Exchange:string;Name:string;Type:string;Country:string;Currency:string;isPrimary?:boolean};
export function searchSymbols(q:string){return getJson<SearchHit[]>(`/search/${encodeURIComponent(q)}`,{limit:'10'},24*3600_000);}
export type EodhdUser={subscriptionType:string;apiRequests:number;dailyRateLimit:number;apiRequestsDate:string};
export function fetchUser(){return getJson<EodhdUser>('/user',{},0);}

export function fetchNews(symbol:string){return getJson<unknown>('/news',{s:symbol,limit:'50',offset:'0'},24*3600_000);}
