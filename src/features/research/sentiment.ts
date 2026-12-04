import type {FinancialPoint} from './contracts';
import type {EvidenceItem} from './evidence';

export type SentimentArticle={id:string;published_at:string;polarity:number|null};
export type SentimentResult={
  status:'ready'|'insufficient_data';
  recentAvg:number|null;priorAvg:number|null;shift:number|null;articleCount:number;score:number|null;
  recentIds:string[];priorIds:string[];reason:string|null;
};
const DAY=86_400_000;
const average=(values:number[])=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
const finite=(v:number|null):v is number=>typeof v==='number'&&Number.isFinite(v);
/** Pure sentiment-v1 aggregation. No headline, article body, URL or provider free text enters this function. */
export function computeSentiment(articles:SentimentArticle[],asOf:string):SentimentResult{
  const end=Date.parse(asOf);if(!Number.isFinite(end))throw new Error('Invalid sentiment as-of timestamp');
  const valid=articles.filter(a=>typeof a.id==='string'&&Number.isFinite(Date.parse(a.published_at))&&Date.parse(a.published_at)<=end);
  const recent=valid.filter(a=>end-Date.parse(a.published_at)<=30*DAY);
  const prior=valid.filter(a=>end-Date.parse(a.published_at)>30*DAY&&end-Date.parse(a.published_at)<=90*DAY);
  const recentScored=recent.filter(a=>finite(a.polarity));
  const priorScored=prior.filter(a=>finite(a.polarity));
  const recentAvg=average(recentScored.map(a=>a.polarity as number));
  const priorAvg=average(priorScored.map(a=>a.polarity as number));
  const shift=recentAvg!=null&&priorAvg!=null?recentAvg-priorAvg:null;
  const score=recentAvg!=null&&shift!=null?clamp(50+30*recentAvg+20*clamp(shift,-1,1),0,100):null;
  const reason=recentScored.length<5?`Only ${recentScored.length} articles with sentiment in the last 30 days; at least 5 are required.`:priorAvg==null?'No scored articles in the prior 31–90 day window; shift and score are unavailable.':null;
  return {status:score!=null&&reason==null?'ready':'insufficient_data',recentAvg,priorAvg,shift,articleCount:recent.length,score,recentIds:recent.map(a=>a.id),priorIds:priorScored.map(a=>a.id),reason};
}
export function buildSentimentEvidence(articles:SentimentArticle[],ticker:string,asOf:string,currency:string,uuid:()=>string=()=>crypto.randomUUID()):{result:SentimentResult;points:FinancialPoint[];items:EvidenceItem[]}{
  const result=computeSentiment(articles,asOf);const points:FinancialPoint[]=[];const items:EvidenceItem[]=[];
  if(result.status!=='ready')return {result,points,items};
  const add=(dataType:FinancialPoint['dataType'],period:string,value:number,unit:FinancialPoint['unit'],label:string,inputPointIds:string[])=>{
    const id=uuid();points.push({id,ticker:'',dataType,value,unit,source:'EODHD',timestamp:asOf,availableAt:asOf,period,currency,provenance:'calculated',methodologyVersion:'sentiment-v1',inputPointIds});
    items.push({id,label,dataType,period,value,unit,provenance:'calculated',source:'News: EODHD'});
  };
  add('news_sentiment','30d',result.recentAvg!,'index','News sentiment average 30D',result.recentIds);
  add('news_sentiment','31-90d',result.priorAvg!,'index','News sentiment average 31–90D',result.priorIds);
  add('news_sentiment','shift',result.shift!,'index','News sentiment shift (30D minus prior)',[...result.recentIds,...result.priorIds]);
  add('news_sentiment','score_30d',result.score!,'index','News sentiment score', [...result.recentIds,...result.priorIds]);
  add('news_count','30d',result.articleCount,'score','News article count 30D',result.recentIds);
  return {result,points,items};
}
