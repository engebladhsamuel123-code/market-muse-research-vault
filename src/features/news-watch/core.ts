import {z} from 'zod';
import {extractNumbers,unsupportedNumbers} from '@/features/research/number-guard';
export const EVENTS=['earnings','guidance','m_and_a','insider','analyst_rating','central_bank','macro_data','regulation','product','legal','geopolitics','other'] as const;
export const TOPICS=['policy_rate','inflation','labour_market','gdp','oil_energy','fx_sek','bond_yields','central_bank','regulation','earnings','m_and_a','insider','geopolitics_trade','guidance'] as const;
export const SENTIMENTS=['BULLISH','NEUTRAL','BEARISH'] as const;
export const IMPORTANCE=['LOW','MEDIUM','HIGH'] as const;
export const NEWS_LIMITS={eodhd:15,newsCost:5,aiCalls:24,itemsPerRun:60,batch:20,alertsPerDay:10} as const;
export type MatchStock={ticker:string;name:string;isin?:string|null;news_aliases?:string[]};
export type MatchedItem={id:string;title:string;source:string;category:string;matched_tickers:string[];matched_topics:string[]};
export const cleanTitle=(s:string)=>s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,200);
export const normalize=(s:string)=>s.normalize('NFKC').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function boundaryMatch(text:string,term:string){const t=normalize(text),n=normalize(term);return n.length>1&&(` ${t} `).includes(` ${n} `);}
export function matchTickers(title:string,stocks:MatchStock[]):string[]{
 const aliases=new Map<string,Set<string>>();
 for(const s of stocks)for(const a of [s.ticker,s.ticker.split('.')[0]??'',s.name,s.isin??'',...(s.news_aliases??[])]){
  const n=normalize(a);if(n.length<2)continue;const owners=aliases.get(n)??new Set<string>();owners.add(s.ticker);aliases.set(n,owners);
 }
 const found=new Set<string>();
 for(const [alias,owners] of aliases)if(owners.size===1&&boundaryMatch(title,alias))for(const ticker of owners)found.add(ticker);
 return [...found].sort();
}
const keywords:Record<(typeof TOPICS)[number],string[]>={policy_rate:['policy rate','interest rate','styrränta','räntesänkning','räntan'],inflation:['inflation','cpi','kpi'],labour_market:['employment','jobs','unemployment','arbetslöshet','sysselsättning'],gdp:['gdp','bnp'],oil_energy:['oil','energy','olja','energi','gas'],fx_sek:['sek','krona','kronan'],bond_yields:['bond yields','treasury','obligationsränta','statsobligation'],central_bank:['central bank','federal reserve','riksbank','ecb','centralbank'],regulation:['regulation','regulator','sec','reglering','finansinspektionen'],earnings:['earnings','quarterly results','delårsrapport','bokslut'],m_and_a:['acquisition','merger','förvärv','fusion'],insider:['insider','insyn'],geopolitics_trade:['tariff','trade','war','tull','handel','krig'],guidance:['guidance','outlook','prognos','vinstvarning']};
export const matchTopics=(title:string)=>TOPICS.filter(t=>keywords[t].some(k=>boundaryMatch(title,k)));
export const alwaysRelevant=(category:string)=>['macro','central_bank','regulator'].includes(category);
export type DedupeRow={id:string;url_hash:string;title_hash:string;published_at:string};
export function duplicateOf(item:Omit<DedupeRow,'id'>,existing:DedupeRow[]):string|null{return existing.find(r=>r.url_hash===item.url_hash||r.title_hash===item.title_hash&&Math.abs(Date.parse(r.published_at)-Date.parse(item.published_at))<=48*3600_000)?.id??null;}
const triageSchema=z.object({id:z.string().uuid(),event_type:z.enum(EVENTS),sentiment:z.enum(SENTIMENTS),importance:z.enum(IMPORTANCE),confidence:z.enum(['low','medium','high']),tickers:z.array(z.string()).max(30)}).strict();
export type Classification=z.infer<typeof triageSchema>;
export function validateTriage(raw:unknown,allowed:MatchedItem[]):{valid:Classification[];invalid:string[]}{
 const envelope=z.object({items:z.array(z.unknown()).max(20)}).strict().safeParse(raw);
 if(!envelope.success)return {valid:[],invalid:allowed.map(i=>i.id)};
 const valid:Classification[]=[];const seen=new Set<string>();
 for(const row of envelope.data.items){const parsed=triageSchema.safeParse(row);if(!parsed.success)continue;const item=allowed.find(i=>i.id===parsed.data.id);if(!item||seen.has(item.id)||parsed.data.tickers.some(t=>!item.matched_tickers.includes(t)))continue;seen.add(item.id);valid.push(parsed.data);}
 return {valid,invalid:allowed.filter(i=>!seen.has(i.id)).map(i=>i.id)};
}
export const briefingSchema=z.object({headline:z.string().min(1).max(200),bullets:z.array(z.string().min(1).max(500)).min(1).max(6),items_cited:z.array(z.string().uuid()).min(1).max(60)}).strict();
export function validateBriefing(raw:unknown,items:{id:string;title:string}[]){const b=briefingSchema.parse(raw);if(b.items_cited.some(id=>!items.some(i=>i.id===id)))throw new Error('Unknown briefing citation');const allowed=items.flatMap(i=>extractNumbers(i.title).map(n=>n.value));const text=[b.headline,...b.bullets].join(' ');if(unsupportedNumbers(text,allowed).length||extractNumbers(text).some(n=>!allowed.some(a=>Math.abs(a-n.value)<.005)))throw new Error('Unsupported briefing number');return b;}
export type ClassifiedArticle={id:string;published_at:string;sentiment:(typeof SENTIMENTS)[number];importance:(typeof IMPORTANCE)[number];tickers:string[];category:string};
export const sentimentValue={BULLISH:1,NEUTRAL:0,BEARISH:-1} as const;
export const importanceWeight={LOW:1,MEDIUM:2,HIGH:3} as const;
export function weightedBalance(items:ClassifiedArticle[]){if(!items.length)return null;return items.reduce((s,i)=>s+sentimentValue[i.sentiment]*importanceWeight[i.importance],0)/items.reduce((s,i)=>s+importanceWeight[i.importance],0);}
export function newsBearFlags(items:ClassifiedArticle[],ticker:string,asOf:string,shift:number|null){const end=Date.parse(asOf);const n=items.filter(i=>i.tickers.includes(ticker)&&i.sentiment==='BEARISH'&&i.importance==='HIGH'&&Date.parse(i.published_at)<=end&&end-Date.parse(i.published_at)<=14*86400_000).length;const flags:{id:string;text:string;severity:2|3}[]=[];if(n>=3)flags.push({id:'high_bearish_news',text:'Three or more high-importance bearish items in 14 days',severity:3});if(shift!=null&&shift<-.3)flags.push({id:'news_shift',text:'Classified news sentiment shift below −0.3',severity:2});return flags;}
export type AlertCandidate =
  | {user_id:string; ticker:string; kind:'company_news'|'sentiment_shift'; item_id:string}
  | {user_id:string; ticker:null; kind:'macro_news'; item_id:string};
export function alertCandidates(item:ClassifiedArticle,users:{id:string;watch:string[];held:string[];macroOptIn:boolean}[],shifts:Record<string,number|null>={}):AlertCandidate[]{
  return users.flatMap<AlertCandidate>(u=>{const ticker=item.tickers.find(t=>u.watch.includes(t)||u.held.includes(t));if(item.importance==='HIGH'&&ticker)return [{user_id:u.id,ticker,kind:'company_news',item_id:item.id}];if(item.importance==='HIGH'&&['macro','central_bank'].includes(item.category)&&u.macroOptIn)return [{user_id:u.id,ticker:null,kind:'macro_news',item_id:item.id}];const held=item.tickers.find(t=>u.held.includes(t)&&(shifts[t]??0)<-.3);return held?[{user_id:u.id,ticker:held,kind:'sentiment_shift',item_id:item.id}]:[];});
}
export const alertSlots=(already:number)=>Math.max(0,NEWS_LIMITS.alertsPerDay-already);
