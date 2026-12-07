/** Server-only. Sveriges Riksbank SWEA API -> macro_observations. Source must be shown as "Sveriges Riksbank". */
import {MACRO_SERIES,type MacroObservation} from './macro-regime';
const BASE='https://api.riksbank.se/swea/v1';
const REFRESH_MS=24*3600_000;
const DAY=86_400_000;
const iso=(t:number)=>new Date(t).toISOString().slice(0,10);
type Raw={date?:string;value?:number|string|null};
async function fetchSeries(id:string,from:string,to:string):Promise<{observed_at:string;value:number}[]>{
  const headers:Record<string,string>={Accept:'application/json'};
  const key=process.env['RIKSBANK_API_KEY'];if(key)headers['Ocp-Apim-Subscription-Key']=key;
  // Verified against all five official series; credentials are optional for public observations.
  const res=await fetch(`${BASE}/Observations/${id}/${from}/${to}`,{headers,redirect:'manual',signal:AbortSignal.timeout(15000)});
  if(!res.ok){console.error(`Riksbank ${id} failed [${res.status}]`);throw new Error(res.status===429?'Riksbank rate limit reached':`Riksbank request failed (${res.status})`);}
  const rows=await res.json() as Raw[];
  if(!Array.isArray(rows))return [];
  return rows.flatMap(r=>{const v=Number(r.value);return typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}/.test(r.date)&&r.value!=null&&Number.isFinite(v)?[{observed_at:r.date.slice(0,10),value:v}]:[];});
}
/** Refreshes at most once per 24h, then returns stored observations. Never throws: on failure returns what is stored. */
export async function ensureMacro():Promise<MacroObservation[]>{
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  try{
    const {data:last,error:lastError}=await supabaseAdmin.from('macro_observations').select('fetched_at').order('fetched_at',{ascending:false}).limit(1);
    if(lastError)throw lastError;
    const lastAt=last?.[0]?.fetched_at?Date.parse(last[0].fetched_at):0;
    if(Date.now()-lastAt>REFRESH_MS){
      const from=iso(Date.now()-420*DAY),to=iso(Date.now());const now=new Date().toISOString();
      for(const id of MACRO_SERIES){
        try{
          const rows=await fetchSeries(id,from,to);
          if(rows.length){const {error}=await supabaseAdmin.from('macro_observations').upsert(rows.map(r=>({series_id:id,observed_at:r.observed_at,value:r.value,source:'Sveriges Riksbank',fetched_at:now})),{onConflict:'series_id,observed_at'});if(error)console.error('macro upsert',id,error.message);}
        }catch(e){console.error('macro series',id,e instanceof Error?e.message:e);if(e instanceof Error&&/rate limit/.test(e.message))break;}
      }
    }
  }catch(e){console.error('ensureMacro',e);}
  const {data,error}=await supabaseAdmin.from('macro_observations').select('series_id,observed_at,value,fetched_at').order('observed_at',{ascending:true}).limit(5000);
  if(error){console.error('Stored macro observations unavailable');return [];}
  return (data??[]).map(r=>({series_id:r.series_id,observed_at:r.observed_at,value:Number(r.value),fetched_at:r.fetched_at}));
}
