const BASE='https://eodhd.com/api';
type Cached<T>={at:number;value:T};
const cache=new Map<string,Cached<unknown>>();
function key(){const k=process.env['EODHD_API_KEY'];if(!k)throw new Error('EODHD key is not configured');return k;}
async function getJson<T>(path:string,params:Record<string,string>,ttlMs:number):Promise<T>{
  const id=path+JSON.stringify(params);const hit=cache.get(id);
  if(hit&&Date.now()-hit.at<ttlMs)return hit.value as T;
  const qs=new URLSearchParams({...params,api_token:key(),fmt:'json'});
  const res=await fetch(`${BASE}${path}?${qs}`,{redirect:'manual'});
  if(!res.ok){const body=(await res.text()).slice(0,200);console.error(`EODHD ${path} failed [${res.status}]: ${body}`);throw new Error(res.status===402||res.status===429?'Daily EODHD request limit reached':res.status===401||res.status===403?'EODHD rejected the key or plan does not include this data':`EODHD request failed (${res.status})`);}
  const value=await res.json() as T;cache.set(id,{at:Date.now(),value});return value;
}
export type EodRow={date:string;open:number;high:number;low:number;close:number;adjusted_close:number;volume:number};
export function fetchEod(symbol:string){return getJson<EodRow[]>(`/eod/${symbol}`,{period:'d',order:'a'},6*3600_000);}
export type Quote={code:string;timestamp:number;close:number;change:number;change_p:number;previousClose:number};
export function fetchQuote(symbol:string){return getJson<Quote>(`/real-time/${symbol}`,{},5*60_000);}
export type EodhdUser={subscriptionType:string;apiRequests:number;dailyRateLimit:number;apiRequestsDate:string};
export function fetchUser(){return getJson<EodhdUser>('/user',{},0);}
