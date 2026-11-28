import {Link} from '@tanstack/react-router';
import {ArrowUpRight,ArrowDownRight} from 'lucide-react';
import {AreaChart,Area,ResponsiveContainer} from 'recharts';
import {useAuth} from '@/features/investor/auth';
import {SectionTitle} from '@/features/investor/primitives';
import {usePrices,DataLabel} from './price-panel';

export const BENCHMARK='SPY.US';
// ETF proxies: the free EODHD plan doesn't cover index symbols, so each card names its ETF.
const PROXIES=[{symbol:'SPY.US',label:'S&P 500 (SPY)'},{symbol:'QQQ.US',label:'Nasdaq 100 (QQQ)'},{symbol:'EWD.US',label:'Sweden (EWD)'},{symbol:'GLD.US',label:'Gold (GLD)'}];

function Card({symbol,label}:{symbol:string;label:string}){
  const q=usePrices(symbol,false);const r=q.data;
  const body=q.isLoading?<p className="muted text-xs">Loading…</p>:!r||!r.ok?<p className="muted text-xs">Market data unavailable{r&&!r.ok?` · ${r.error}`:''}</p>:(()=>{
    const s=r.series;const last=s[s.length-1]!;const prev=s[s.length-2];
    const chg=prev?(last.close-prev.close)/prev.close*100:null;
    return <><div className="market-value">{last.close.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})} <small className="muted">{r.currency}</small></div>
      {chg!=null&&<div className={`market-change ${chg>=0?'positive':'negative'}`}>{chg>=0?<ArrowUpRight/>:<ArrowDownRight/>}{chg>=0?'+':''}{chg.toFixed(2)}%</div>}
      <div className="spark"><ResponsiveContainer width="100%" height="100%"><AreaChart data={s.slice(-23).map(b=>({v:b.close}))}><Area dataKey="v" stroke={chg!=null&&chg<0?'var(--negative)':'var(--positive)'} fill="transparent" strokeWidth={1.3} isAnimationActive={false}/></AreaChart></ResponsiveContainer></div>
      <p className="text-[10px] muted mt-1">EOD close {r.lastTradingDate}</p></>;})();
  return <Link to="/stock/$ticker" params={{ticker:symbol}} className="market-card"><div className="symbol flex items-center gap-2">{symbol} <DataLabel value="EOD"/></div><div className="market-name">{label}</div>{body}</Link>;
}

export function RealMarketCards(){
  const {user}=useAuth();
  return <><SectionTitle title="Market overview"><span className="text-[10px] muted ml-2">EODHD · ETF proxies</span></SectionTitle>
    {user?<div className="market-grid">{PROXIES.map(p=><Card key={p.symbol} {...p}/>)}</div>
    :<div className="empty-state"><h2>Sign in to load market data</h2><p>Real EODHD prices are available to signed-in users.</p><Link to="/login" className="underline">Sign in</Link></div>}</>;
}
