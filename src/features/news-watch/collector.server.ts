import {XMLParser} from 'fast-xml-parser';
import {z} from 'zod';
import {supabaseAdmin as db} from '@/integrations/supabase/client.server';
import {alwaysRelevant,cleanTitle,normalize,matchTickers,matchTopics,duplicateOf,type MatchStock} from './core';
import {resolveProviderSymbol} from '@/features/market/symbols';
const entrySchema=z.object({provider_id:z.string().min(1).max(1000),title:z.string().min(1).max(200),url:z.string().url().refine(u=>/^https?:\/\//.test(u)),published_at:z.string().datetime({offset:true}),provider_polarity:z.number().min(-1).max(1).nullable().default(null)});
const object=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
const list=(v:unknown):unknown[]=>Array.isArray(v)?v:v?[v]:[];
const str=(v:unknown)=>typeof v==='string'?v:typeof v==='number'?String(v):'';
export async function hash(s:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(b=>b.toString(16).padStart(2,'0')).join('');}
export function parseFeed(xml:string){
 const p=object(new XMLParser({ignoreAttributes:false,processEntities:true}).parse(xml));const rss=object(object(p['rss'])['channel']);const atom=object(p['feed']);
 return list(rss['item']??atom['entry']).flatMap(raw=>{const r=object(raw);const link=typeof r['link']==='string'?r['link']:str(object(list(r['link']).find(v=>object(v)['@_rel']==='alternate')??list(r['link'])[0])['@_href']);const date=Date.parse(str(r['pubDate']??r['published']??r['updated']));if(!Number.isFinite(date))return [];const parsed=entrySchema.safeParse({provider_id:str(r['guid']??r['id'])||link,title:cleanTitle(str(r['title'])),url:link,published_at:new Date(date).toISOString()});return parsed.success?[parsed.data]:[];});
}
export async function newsStocks():Promise<MatchStock[]>{const {data,error}=await db.from('stocks').select('ticker,name,currency,isin,news_aliases').limit(5000);if(error)throw error;const grouped=new Map<string,MatchStock>();for(const s of data??[]){const ticker=resolveProviderSymbol(s.ticker,s.currency)??s.ticker;const old=grouped.get(ticker);grouped.set(ticker,{ticker,name:s.name,isin:s.isin,news_aliases:[...(old?.news_aliases??[]),s.ticker,...s.news_aliases,old?.name??s.name]});}return [...grouped.values()];}
export async function collectNews(){
 const claim=await db.rpc('claim_news_job',{p_id:'collect'});if(claim.error)throw claim.error;if(!claim.data)return {busy:true};let count=0;
 try{
 const stocks=await newsStocks();const {data:sources,error}=await db.from('news_sources').select('*').eq('active',true);if(error)throw error;
 for(const source of sources??[]){try{
  let rows:z.infer<typeof entrySchema>[]=[];let etag=source.etag,lastModified=source.last_modified;
  if(source.id==='eodhd'){
   const {data:watch,error:we}=await db.from('watchlists').select('ticker').limit(5000);if(we)throw we;
   const symbols=[...new Set((watch??[]).map(w=>stocks.find(s=>s.ticker===w.ticker||s.news_aliases?.includes(w.ticker))?.ticker).filter((s):s is string=>!!s))].sort();
   const {fetchNews}=await import('@/features/market/eodhd.server');
   for(const symbol of symbols.slice(0,3)){const raw=await fetchNews(symbol);const items=z.array(z.object({date:z.string(),title:z.string(),link:z.string(),sentiment:z.object({polarity:z.number().nullable().optional()}).passthrough().optional()}).passthrough()).parse(raw);rows.push(...items.flatMap(i=>{const t=Date.parse(i.date);const p=entrySchema.safeParse({provider_id:i.link,title:cleanTitle(i.title),url:i.link,published_at:Number.isFinite(t)?new Date(t).toISOString():'',provider_polarity:i.sentiment?.polarity??null});return p.success?[p.data]:[];}));}
  }else{
   const headers=new Headers();if(etag)headers.set('If-None-Match',etag);if(lastModified)headers.set('If-Modified-Since',lastModified);
   if(source.id==='sec'){const email=process.env['CONTACT_EMAIL'];if(!email)throw new Error('CONTACT_EMAIL is not configured');headers.set('User-Agent',`AI Investor News Watch ${email}`);}
   const res=await fetch(source.url,{headers,signal:AbortSignal.timeout(12000),redirect:'error'});
   if(res.status===304){await db.from('news_sources').update({last_success_at:new Date().toISOString(),last_error:null}).eq('id',source.id);continue;}
   if(!res.ok)throw new Error(`Feed returned HTTP ${res.status}`);const xml=await res.text();if(xml.length>2_000_000)throw new Error('Feed exceeds size limit');rows=parseFeed(xml);etag=res.headers.get('etag');lastModified=res.headers.get('last-modified');
  }
  for(const row of rows.sort((a,b)=>b.published_at.localeCompare(a.published_at)).slice(0,80)){
   if(count>=200)break;const timestamp=Date.parse(row.published_at);if(timestamp>Date.now()||timestamp<Date.now()-90*86400_000)continue;
   const url=new URL(row.url);url.hash='';for(const k of [...url.searchParams.keys()])if(k.startsWith('utm_'))url.searchParams.delete(k);
   const url_hash=await hash(url.href),title_hash=await hash(normalize(row.title));
   const {data:existing,error:de}=await db.from('news_items').select('id,url_hash,title_hash,published_at').or(`url_hash.eq.${url_hash},title_hash.eq.${title_hash}`).limit(100);if(de)throw de;
   const duplicate=duplicateOf({url_hash,title_hash,published_at:row.published_at},existing??[]);
   if(duplicate){const {error:dupError}=await db.from('news_duplicates').upsert({url_hash,url:row.url,source_id:source.id,item_id:duplicate},{onConflict:'url_hash'});if(dupError)throw dupError;continue;}
   const matched_tickers=matchTickers(row.title,stocks),matched_topics=matchTopics(row.title);const relevant=alwaysRelevant(source.category)||matched_tickers.length>0;
   const {error:insertError}=await db.from('news_items').upsert({...row,source_id:source.id,url_hash,title_hash,language:source.language,matched_tickers,matched_topics,status:relevant?'new':'ignored',reason:relevant?null:'No unambiguous stock match'},{onConflict:'source_id,provider_id',ignoreDuplicates:true});if(insertError)throw insertError;count++;
  }
  const {error:updateError}=await db.from('news_sources').update({last_success_at:new Date().toISOString(),last_error:null,etag,last_modified:lastModified}).eq('id',source.id);if(updateError)throw updateError;
 }catch(e){await db.from('news_sources').update({last_error:e instanceof Error?e.message:'Source failed'}).eq('id',source.id);}}
 await db.from('news_watch_state').update({completed_at:new Date().toISOString(),locked_until:null}).eq('id','collect');return {collected:count};
 }catch(e){await db.from('news_watch_state').update({last_error:'Collector failed',locked_until:null}).eq('id','collect');throw e;}
}
