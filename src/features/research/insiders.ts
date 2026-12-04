import type {FinancialPoint} from './contracts';
import type {EvidenceItem} from './evidence';

export type InsiderTransaction={id:string;transaction_date:string;nature:string;volume:number|null;price:number|null;currency:string|null};
export type InsiderSummary={buys:number;sells:number;net:number;buyValueSek:number|null;sellValueSek:number|null;netValueSek:number|null;ids:string[]};
const DAY=86_400_000;
const finite=(v:number|null):v is number=>typeof v==='number'&&Number.isFinite(v);
function total(rows:InsiderTransaction[]):number|null{
  const sek=rows.filter(r=>r.currency==='SEK');
  if(sek.some(r=>!finite(r.volume)||!finite(r.price)))return null;
  return sek.reduce((sum,r)=>sum+(r.volume??0)*(r.price??0),0);
}
/** Pure insider-v1 summary. Only Förvärv and Avyttring count; SEK values are never mixed with other currencies. */
export function summarizeInsiders(rows:InsiderTransaction[],asOf:string):InsiderSummary{
  const end=Date.parse(asOf);if(!Number.isFinite(end))throw new Error('Invalid insider as-of timestamp');
  const recent=rows.filter(r=>{const t=Date.parse(`${r.transaction_date.slice(0,10)}T00:00:00Z`);return Number.isFinite(t)&&t<=end&&end-t<=90*DAY&&(r.nature==='Förvärv'||r.nature==='Avyttring');});
  const buys=recent.filter(r=>r.nature==='Förvärv'),sells=recent.filter(r=>r.nature==='Avyttring');
  const buyValueSek=total(buys),sellValueSek=total(sells);
  return {buys:buys.length,sells:sells.length,net:buys.length-sells.length,buyValueSek,sellValueSek,netValueSek:buyValueSek!=null&&sellValueSek!=null?buyValueSek-sellValueSek:null,ids:recent.map(r=>r.id)};
}
export function buildInsiderEvidence(rows:InsiderTransaction[],ticker:string,asOf:string,uuid:()=>string=()=>crypto.randomUUID()):{summary:InsiderSummary;points:FinancialPoint[];items:EvidenceItem[]}{
  const summary=summarizeInsiders(rows,asOf);const id=uuid();
  const point:FinancialPoint={id,ticker,dataType:'insider_net_count_90d',value:summary.net,unit:'score',source:'Finansinspektionen',timestamp:asOf,availableAt:asOf,period:'90d',currency:'SEK',provenance:'calculated',methodologyVersion:'insider-v1',inputPointIds:summary.ids};
  return {summary,points:[point],items:[{id,label:'Net insider transactions 90D (buys − sells)',dataType:'insider_net_count_90d',period:'90d',value:summary.net,unit:'score',provenance:'calculated',source:'Insider: Finansinspektionen'}]};
}
