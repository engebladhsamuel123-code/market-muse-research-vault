import {fetchEod,searchSymbols} from './eodhd.server';
import {supabaseAdmin} from '@/integrations/supabase/client.server';
const REFRESH_MS=12*3600_000;
/** Ensures the stocks row exists and stored EODHD daily history is fresh (refetches at most every 12h). */
export async function ensureHistory(symbol:string){
    let {data:stock}=await supabaseAdmin.from('stocks').select('ticker,name,country,currency,exchange').eq('ticker',symbol).maybeSingle();
    if(!stock){
      const [code,exchange]=symbol.split('.') as [string,string];
      const hits=await searchSymbols(code);
      const hit=hits.find(h=>h.Code.toUpperCase()===code&&h.Exchange.toUpperCase()===exchange);
      if(!hit)return {ok:false as const,error:'Symbol not found at EODHD'};
      const row={ticker:symbol,name:hit.Name,sector:'Unclassified',country:hit.Country,currency:hit.Currency,exchange:hit.Exchange,source:'EODHD',provider_symbols:{eodhd:symbol},is_demo:false};
      const {error}=await supabaseAdmin.from('stocks').upsert(row,{onConflict:'ticker'});if(error)throw error;
      stock={ticker:symbol,name:hit.Name,country:hit.Country,currency:hit.Currency,exchange:hit.Exchange};
    }
    const {data:latest}=await supabaseAdmin.from('price_history').select('fetched_at').eq('provider_symbol',symbol).eq('source','EODHD').order('fetched_at',{ascending:false}).limit(1).maybeSingle();
    let stored=false;
    if(!latest?.fetched_at||Date.now()-new Date(latest.fetched_at).getTime()>REFRESH_MS){
      const from=new Date(Date.now()-30*365*86400_000).toISOString().slice(0,10);
      const rows=await fetchEod(symbol,from);const fetchedAt=new Date().toISOString();
      // Only store bars EODHD actually returned with a close; nothing interpolated.
      const records=rows.filter(r=>typeof r.close==='number').map(r=>({ticker:symbol,provider_symbol:symbol,observed_at:`${r.date}T00:00:00Z`,open:r.open,high:r.high,low:r.low,close:r.close as number,adjusted_close:r.adjusted_close,volume:r.volume,currency:stock!.currency,source:'EODHD',period:'1d',adjustment_basis:'split_dividend_adjusted_close',fetched_at:fetchedAt,is_demo:false}));
      for(let i=0;i<records.length;i+=500){const {error}=await supabaseAdmin.from('price_history').upsert(records.slice(i,i+500),{onConflict:'provider_symbol,observed_at,source'});if(error)throw error;}
      stored=true;
    }
    return {ok:true as const,stock:stock!,stored};
}
