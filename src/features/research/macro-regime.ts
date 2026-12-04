import type {FinancialPoint} from './contracts';
import type {EvidenceItem} from './evidence';

export const MACRO_SERIES=['SECBREPOEFF','SEKUSDPMI','SEKEURPMI','SEGVB2YC','SEGVB10YC'] as const;
export type MacroSeriesId=(typeof MACRO_SERIES)[number];
export type MacroObservation={series_id:string;observed_at:string;value:number;fetched_at?:string};
export type MacroRegime={
  status:'ready'|'insufficient_data';
  regime:'supportive'|'neutral'|'headwind'|null;
  macroScore:number|null;
  drivers:string[];
  coveredSeries:MacroSeriesId[];
  policyRateChange180d:number|null;
  yieldCurve10y2y:number|null;
  sekUsdChange180d:number|null;
};
const DAY=86_400_000;
const LABELS:Record<MacroSeriesId,string>={SECBREPOEFF:'Policy rate',SEKUSDPMI:'SEK/USD',SEKEURPMI:'SEK/EUR',SEGVB2YC:'Government bond 2Y',SEGVB10YC:'Government bond 10Y'};
const DATA_TYPES:Record<MacroSeriesId,FinancialPoint['dataType']>={SECBREPOEFF:'policy_rate',SEKUSDPMI:'sek_usd',SEKEURPMI:'sek_eur',SEGVB2YC:'government_bond_2y',SEGVB10YC:'government_bond_10y'};
const clamp=(v:number)=>Math.max(0,Math.min(100,v));
const valid=(o:MacroObservation)=>MACRO_SERIES.includes(o.series_id as MacroSeriesId)&&/^\d{4}-\d{2}-\d{2}/.test(o.observed_at)&&Number.isFinite(o.value);
const sorted=(observations:MacroObservation[],series:MacroSeriesId)=>observations.filter(o=>o.series_id===series&&valid(o)).sort((a,b)=>a.observed_at.localeCompare(b.observed_at));
const latest=(rows:MacroObservation[])=>rows.at(-1)??null;
function baseline(rows:MacroObservation[],days=180):MacroObservation|null{
  const end=latest(rows);if(!end)return null;
  const target=Date.parse(end.observed_at.slice(0,10)+'T00:00:00Z')-days*DAY;
  return rows.filter(r=>Date.parse(r.observed_at.slice(0,10)+'T00        :00Z'.replace('        ',''))<=target).at(-1)??null;
}
function change(rows:MacroObservation[],percent:boolean):number|null{
  const end=latest(rows),start=baseline(rows);if(!end||!start||end.observed_at===start.observed_at)return null;
  const days=(Date.parse(end.observed_at.slice(0,10))-Date.parse(start.observed_at.slice(0,10)))/DAY;
  if(days<180)return null;
  return percent?(end.value/start.value-1)*100:end.value-start.value;
}
function curve(observations:MacroObservation[]):number|null{
  const ten=latest(sorted(observations,'SEGVB10YC')),two=latest(sorted(observations,'SEGVB2YC'));
  if(!ten||!two||Math.abs(Date.parse(ten.observed_at)-Date.parse(two.observed_at))>7*DAY)return null;
  return ten.value-two.value;
}
const pp=(v:number)=>`${Math.abs(v).toFixed(2)} percentage points`;
/** Pure macro-v1 rules. A series is covered only when its own observations span at least 180 days. */
export function computeMacroRegime(observations:MacroObservation[]):MacroRegime{
  const coveredSeries=MACRO_SERIES.filter(id=>{const rows=sorted(observations,id),first=rows[0],last=latest(rows);return !!first&&!!last&&(Date.parse(last.observed_at)-Date.parse(first.observed_at))/DAY>=180;});
  const policyRateChange180d=change(sorted(observations,'SECBREPOEFF'),false);
  const yieldCurve10y2y=curve(observations);
  const sekUsdChange180d=change(sorted(observations,'SEKUSDPMI'),true);
  if(coveredSeries.length<3)return {status:'insufficient_data',regime:null,macroScore:null,drivers:[`Only ${coveredSeries.length} of 5 macro series have at least 180 days of data; 3 are required.`],coveredSeries:[...coveredSeries],policyRateChange180d,yieldCurve10y2y,sekUsdChange180d};
  let score=50;const drivers:string[]=[];
  if(policyRateChange180d!=null){
    if(policyRateChange180d<-.25){score+=15;drivers.push(`Policy rate fell ${pp(policyRateChange180d)} over 180 days (easing).`);}
    else if(policyRateChange180d>.25){score-=15;drivers.push(`Policy rate rose ${pp(policyRateChange180d)} over exact 180 days (tightening).`);}
    else drivers.push(`Policy rate changed ${policyRateChange180d.toFixed(2)} percentage points over 180 days (within the neutral band).`);
  }
  if(yieldCurve10y2y!=null){
    if(yieldCurve10y2y<0){score-=15;drivers.push(`10Y minus 2Y yield is ${yieldCurve10y2y.toFixed(2)} percentage points (inversion warning).`);}
    else{score+=5;drivers.push(`10Y minus 2Y yield is ${yieldCurve10y2y.toFixed(2)} percentage points (not inverted).`);}
  }
  if(sekUsdChange180d!=null){
    if(sekUsdChange180d>5){score-=10;drivers.push(`SEK weakened ${sekUsdChange180d.toFixed(2)}% against USD over 180 days.`);}
    else if(sekUsdChange180d< -5){score+=10;drivers.push(`SEK strengthened ${Math.abs(sekUsdChange180d).toFixed(2)}% against USD over 180 days.`);}
    else drivers.push(`SEK/USD changed ${sekUsdChange180d.toFixed(2)}% over 180 days (within the neutral band).`);
  }
  const macroScore=clamp(score);
  return {status:'ready',regime:macroScore>=60?'supportive':macroScore<=40?'headwind':'neutral',macroScore,drivers,coveredSeries:[...coveredSeries],policyRateChange180d,yieldCurve10y2y,sekUsdChange180d};
}

/** Emits only current and 180-day baseline observations, never thousands of raw rows to a model. */
export function buildMacroEvidence(observations:MacroObservation[],regime:MacroRegime,uuid:()=>string=()=>crypto.randomUUID()):{points:FinancialPoint[];items:EvidenceItem[]}{
  const points:FinancialPoint[]=[];const items:EvidenceItem[]=[];const rawIds=new Map<string,string>();
  const addRaw=(series:MacroSeriesId,row:MacroObservation,period:string)=>{
    const id=uuid();const timestamp=`${row.observed_at.slice(0,10)}T00:00:00Z`;const unit=series==='SEKUSDPMI'||series==='SEKEURPMI'?'ratio':'percent';
    points.push({id,ticker:'MACRO.SE',dataType:DATA_TYPES[series],value:row.value,unit,source:'Sveriges Riksbank',timestamp,availableAt:row.fetched_at??timestamp,period,currency:'SEK',provenance:'real',inputPointIds:[]});
    items.push({id,label:`${LABELS[series]}${period==='180d_baseline'?' · 180D baseline':''}`,dataType:DATA_TYPES[series],period,value:row.value,unit,provenance:'real',source:'Source: Sveriges Riksbank'});
    rawIds.set(`${series}|${period}`,id);return id;
  };
  for(const series of MACRO_SERIES){const rows=sorted(observations,series),end=latest(rows);if(end)addRaw(series,end,'latest');}
  for(const series of ['SECBREPOEFF','SEKUSDPMI'] as const){const start=baseline(sorted(observations,series));if(start)addRaw(series,start,'180d_baseline');}
  const derivedIds:string[]=[];
  const addDerived=(dataType:FinancialPoint['dataType'],period:string,value:number,unit:FinancialPoint['unit'],label:string,inputPointIds:string[])=>{
    const id=uuid();points.push({id,ticker:'MACRO.SE',dataType,value,unit,source:'Sveriges Riksbank/macro-v1',timestamp:new Date().toISOString(),availableAt:new Date().toISOString(),period,currency:'SEK',provenance:'calculated',methodologyVersion:'macro-v1',inputPointIds});
    items.push({id,label,dataType,period,value,unit,provenance:'calculated',source:'Source: Sveriges Riksbank'});derivedIds.push(id);return id;
  };
  const ids=(series:MacroSeriesId)=>[rawIds.get(`${series}|latest`),rawIds.get(`${series}|180d_baseline`)].filter((x):x is string=>!!x);
  if(regime.policyRateChange180d!=null)addDerived('policy_rate','180d_change',regime.policyRateChange180d,'percent','Policy rate change 180D (percentage points)',ids('SECBREPOEFF'));
  if(regime.yieldCurve10y2y!=null)addDerived('yield_curve_10y_2y','latest',regime.yieldCurve10y2y,'percent','Yield curve 10Y − 2Y (percentage points)',[rawIds.get('SEGVB10YC|latest'),rawIds.get('SEGVB2YC|latest')].filter((x):x is string=>!!x));
  if(regime.sekUsdChange180d!=null)addDerived('sek_usd','180d_change',regime.sekUsdChange180d,'percent','SEK/USD change 180D (%)',ids('SEKUSDPMI'));
  if(regime.macroScore!=null){
    const allRaw=[...rawIds.values()];addDerived('macro_score','latest',regime.macroScore,'index',`Macro Score (${regime.regime??'neutral'})`,[...derivedIds,...allRaw]);
  }
  return {points,items};
}
