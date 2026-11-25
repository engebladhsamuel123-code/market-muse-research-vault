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
