// Maps app tickers to EODHD exchange-qualified symbols.
const overrides: Record<string,string> = { ABB:'ABBN.SW', ASML:'ASML.AS' };
const suffixByCurrency: Record<string,string> = { USD:'US', SEK:'ST', EUR:'AS', CHF:'SW' };
export function toEodhdSymbol(ticker:string, currency:string){
  const t=ticker.toUpperCase();
  if(overrides[t]) return overrides[t];
  const suffix=suffixByCurrency[currency];
  if(!suffix) throw new Error(`No exchange mapping for ${t} (${currency})`);
  return `${t}.${suffix}`;
}
export const CHART_PERIOD_DAYS: Record<string,number|null> = { '1D':1,'1W':7,'1M':31,'3M':92,'6M':183,'1Y':366,'3Y':1096,'5Y':1827,'MAX':null };
export const PROVIDER_SYMBOL=/^[A-Z0-9-]{1,15}\.[A-Z]{1,6}$/;
/** Route param → EODHD symbol; null when it can't be resolved without guessing. */
export function resolveProviderSymbol(param:string, demoCurrency?:string){
  const p=param.toUpperCase();
  if(PROVIDER_SYMBOL.test(p)) return p;
  if(!demoCurrency) return null;
  try{return toEodhdSymbol(p,demoCurrency);}catch{return null;}
}
/** Keep bars inside the selected period, measured back from the latest trading date. */
export function sliceByPeriod<T extends {date:string}>(series:T[], period:string){
  const days=CHART_PERIOD_DAYS[period];
  if(days==null||series.length===0) return series;
  const last=new Date(series[series.length-1]!.date+'T00:00:00Z').getTime();
  const cutoff=last-days*86400_000;
  return series.filter(b=>new Date(b.date+'T00:00:00Z').getTime()>cutoff);
}
/** Latest stored EOD close and day change vs the previous stored close. Shared by Dashboard and stock pages so one symbol shows one price. */
export function latestEod<T extends {date:string;close:number}>(series:T[]){
  const last=series[series.length-1];if(!last)return null;const prev=series[series.length-2];
  const change=prev?last.close-prev.close:null;
  return {close:last.close,date:last.date,prevClose:prev?.close??null,change,changePct:prev&&change!=null?change/prev.close*100:null};
}
