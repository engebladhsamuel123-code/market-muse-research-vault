import type {FinancialPoint} from './contracts';

/** Subset of a stored quant_metrics row that becomes evidence. All values are numbers or null. */
export type QuantEvidenceInput={
  stock_id:string;calculation_date:string;calculated_at:string;latest_close:number|null;currency:string;
  methodology_version:string;benchmark_symbol:string|null;
  sma20:number|null;sma50:number|null;sma200:number|null;rsi14:number|null;
  macd:number|null;macd_signal:number|null;macd_histogram:number|null;
  volatility_20d:number|null;return_1m:number|null;rs_3m:number|null;
};
export const EVIDENCE_SOURCE='EODHD';
type Spec={key:keyof QuantEvidenceInput;dataType:FinancialPoint['dataType'];unit:FinancialPoint['unit'];period:string;label:string};
const SPECS:Spec[]=[
  {key:'sma20',dataType:'sma_20',unit:'currency',period:'20d',label:'SMA 20'},
  {key:'sma50',dataType:'sma_50',unit:'currency',period:'50d',label:'SMA 50'},
  {key:'sma200',dataType:'sma_200',unit:'currency',period:'200d',label:'SMA 200'},
  {key:'rsi14',dataType:'rsi',unit:'index',period:'14d',label:'RSI 14'},
  {key:'macd',dataType:'macd',unit:'currency',period:'12-26',label:'MACD'},
  {key:'macd_signal',dataType:'macd_signal',unit:'currency',period:'9d',label:'MACD signal'},
  {key:'macd_histogram',dataType:'macd_histogram',unit:'currency',period:'12-26-9',label:'MACD histogram'},
  {key:'volatility_20d',dataType:'volatility',unit:'percent',period:'20d',label:'Volatility 20D (annualised %)'},
  {key:'return_1m',dataType:'momentum',unit:'percent',period:'1M',label:'Return 1M (%)'},
  {key:'rs_3m',dataType:'relative_strength',unit:'percent',period:'3M',label:'Relative strength 3M vs benchmark (%)'},
];
export type EvidenceItem={id:string;label:string;dataType:FinancialPoint['dataType'];period:string;value:number;unit:FinancialPoint['unit'];provenance:'real'|'calculated';source?:string};
/** One real closing price plus calculated points that each cite that close as input. Nothing is invented: null metrics are skipped. */
export function buildQuantEvidence(row:QuantEvidenceInput,uuid:()=>string=()=>crypto.randomUUID()):{points:FinancialPoint[];items:EvidenceItem[];skipped:string[]}{
  const points:FinancialPoint[]=[];const items:EvidenceItem[]=[];const skipped:string[]=[];
  if(row.latest_close==null||!Number.isFinite(row.latest_close))return {points,items,skipped:['close']};
  const ts=`${row.calculation_date}T00:00:00Z`;
  const closeId=uuid();
  points.push({id:closeId,ticker:row.stock_id,dataType:'close',value:row.latest_close,unit:'currency',source:EVIDENCE_SOURCE,timestamp:ts,availableAt:ts,period:'1d',currency:row.currency,provenance:'real',inputPointIds:[]});
  items.push({id:closeId,label:'Latest close',dataType:'close',period:'1d',value:row.latest_close,unit:'currency',provenance:'real'});
  for(const s of SPECS){
    const v=row[s.key];
    if(typeof v!=='number'||!Number.isFinite(v)){skipped.push(s.label);continue;}
    const id=uuid();
    points.push({id,ticker:row.stock_id,dataType:s.dataType,value:v,unit:s.unit,source:`${EVIDENCE_SOURCE}/${row.methodology_version}`,timestamp:ts,availableAt:row.calculated_at,period:s.period,currency:row.currency,provenance:'calculated',methodologyVersion:row.methodology_version,inputPointIds:[closeId]});
    items.push({id,label:s.label,dataType:s.dataType,period:s.period,value:v,unit:s.unit,provenance:'calculated'});
  }
  return {points,items,skipped};
}
