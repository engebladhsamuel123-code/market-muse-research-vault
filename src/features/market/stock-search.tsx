import {useEffect,useState} from 'react';
import {Link} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {Search} from 'lucide-react';
import {useAuth} from '@/features/investor/auth';
import {searchStocks} from './market.functions';
export function StockSearch(){
  const {user}=useAuth();const run=useServerFn(searchStocks);const [text,setText]=useState('');const [q,setQ]=useState('');
  useEffect(()=>{const t=setTimeout(()=>setQ(text.trim()),600);return()=>clearTimeout(t);},[text]);
  const res=useQuery({queryKey:['symbol-search',q.toLowerCase()],enabled:!!user&&q.length>=2,staleTime:24*3600_000,retry:false,queryFn:()=>run({data:{q}})});
  const close=()=>{setText('');setQ('');};
  return <div className="search"><Search/><input placeholder="Search ticker or company" aria-label="Search stocks" value={text} onChange={e=>setText(e.target.value)}/>
    {text&&<div className="search-results">
      {!user?<p className="p-3 muted">Sign in to search EODHD symbols</p>
      :text.trim().length<2||res.isFetching||q!==text.trim()?<p className="p-3 muted">Searching EODHD…</p>
      :res.data&&!res.data.ok?<p className="p-3 muted">Search unavailable: {res.data.error}</p>
      :res.data?.results.length?res.data.results.map(s=><Link key={s.symbol} to="/stock/$ticker" params={{ticker:s.symbol}} onClick={close}><strong>{s.symbol}</strong><span className="muted text-[10px]">{s.name} · {s.currency}</span></Link>)
      :<p className="p-3 muted">No matching EODHD symbols</p>}
    </div>}</div>;
}
