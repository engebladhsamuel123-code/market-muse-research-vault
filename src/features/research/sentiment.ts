import type {FinancialPoint} from './contracts';
import type {EvidenceItem} from './evidence';
import {weightedBalance,type ClassifiedArticle} from '@/features/news-watch/core';
export type SentimentArticle=ClassifiedArticle;
export type SentimentResult={status:'ready'|'insufficient_data';recentAvg:number|null;priorAvg:number|null;shift:number|null;articleCount:number;score:number|null;recentIds:string[];priorIds:string[];reason:string|null};
const DAY=86400_000;
/** news-v1: only validated enums and importance weights enter scoring, never headline text or model summaries. */
export function computeSentiment(articles:SentimentArticle[],asOf:string):SentimentResult{
 const end=Date.parse(asOf);if(!Number.isFinite(end))throw new Error('Invalid sentiment as-of timestamp');
 const valid=articles.filter(a=>Number.isFinite(Date.parse(a.published_at))&&Date.parse(a.published_at)<=end);
 const recent=valid.filter(a=>end-Date.parse(a.published_at)<=30*DAY),prior=valid.filter(a=>end-Date.parse(a.published_at)>30*DAY&&end-Date.parse(a.published_at)<=90*DAY);
 const recentAvg=weightedBalance(recent),priorAvg=weightedBalance(prior);const shift=recentAvg!=null&&priorAvg!=null?recentAvg-priorAvg:null;
 const reason=recent.length<5?`Only ${recent.length} relevant items in 30 days; at least 5 are required.`:priorAvg==null?'No classified items in the prior 31–90 days; shift and score unavailable.':null;
 const score=reason==null&&recentAvg!=null&&shift!=null?Math.max(0,Math.min(100,50+30*recentAvg+20*Math.max(-1,Math.min(1,shift)))):null;
 return {status:score!=null?'ready':'insufficient_data',recentAvg,priorAvg,shift,articleCount:recent.length,score,recentIds:recent.map(i=>i.id),priorIds:prior.map(i=>i.id),reason};
}
export function buildSentimentEvidence(articles:SentimentArticle[],ticker:string,asOf:string,currency:string,uuid:()=>string=()=>crypto.randomUUID()):{result:SentimentResult;points:FinancialPoint[];items:EvidenceItem[]}{
 const result=computeSentiment(articles,asOf);const points:FinancialPoint[]=[],items:EvidenceItem[]=[];
 if(result.status!=='ready'||result.recentAvg==null||result.priorAvg==null||result.shift==null||result.score==null)return {result,points,items};
 for(const [period,value,label,ids] of [['30d',result.recentAvg,'News sentiment average 30D',result.recentIds],['31-90d',result.priorAvg,'News sentiment average 31–90D',result.priorIds],['shift',result.shift,'News sentiment shift',[...result.recentIds,...result.priorIds]],['score_30d',result.score,'News sentiment score',[...result.recentIds,...result.priorIds]]] as const){
  const id=uuid();points.push({id,ticker,dataType:'news_sentiment',value,unit:'index',source:'Classified official feeds / news-v1',timestamp:asOf,availableAt:asOf,period,currency,provenance:'calculated',methodologyVersion:'news-v1',inputPointIds:[...ids]});items.push({id,label,dataType:'news_sentiment',period,value,unit:'index',provenance:'calculated',source:'Classified news'});
 }
 const id=uuid();points.push({id,ticker,dataType:'news_count',value:result.articleCount,unit:'score',source:'Classified news',timestamp:asOf,availableAt:asOf,period:'30d',currency,provenance:'calculated',methodologyVersion:'news-v1',inputPointIds:result.recentIds});items.push({id,label:'Relevant news count 30D',dataType:'news_count',period:'30d',value:result.articleCount,unit:'score',provenance:'calculated'});
 return {result,points,items};
}
