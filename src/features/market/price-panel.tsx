import {useState} from 'react';
import {Link} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {AreaChart,Area,XAxis,YAxis,CartesianGrid,Tooltip,ResponsiveContainer} from 'recharts';
import {Button} from '@/components/ui/button';
import {useAuth} from '@/features/investor/auth';
import {getStockPrices,type PriceResult} from './market.functions';
import {CHART_PERIOD_DAYS,sliceByPeriod,latestEod} from './symbols';

const PERIODS=Object.keys(CHART_PERIOD_DAYS);
const fmt=(n:number,c:string)=>`${n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})} ${c}`;
const ts=(iso:string)=>new Date(iso).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});

export function usePrices(symbol:string|null,withQuote=true){
  const {user}=useAuth();const fetchPrices=useServerFn(getStockPrices);
  return useQuery({queryKey:['prices',symbol,withQuote],enabled:!!user&&!!symbol,staleTime:10*60_000,retry:false,queryFn:()=>fetchPrices({data:{symbol:symbol!,quote:withQuote}})});
}
export function DataLabel({value}:{value:'EOD'|'Delayed'|'Real-time'}){return <span className={`tag ${value==='Real-time'?'positive':'warning'}`}>{value}</span>}

export function MarketUnavailable({reason}:{reason:string}){return <div className="empty-state"><h2>Market data unavailable</h2><p>{reason}</p></div>}

export function PriceStat({result}:{result:PriceResult|undefined}){
  const e=result?.ok?latestEod(result.series):null;
  if(!result?.ok||!e) return <div className="stat"><p>Last close / daily change</p><strong>—</strong><p className="mt-2">Market data unavailable</p></div>;
  const q=result.quote;
  return <div className="stat" data-testid="price-stat"><p className="flex items-center gap-2">Last close <DataLabel value="EOD"/></p>
    <strong className="mono">{fmt(e.close,result.currency)}</strong>
    {e.change!=null&&e.changePct!=null&&<p className={`mt-2 mono ${e.change>=0?'positive':'negative'}`}>{e.change>=0?'+':''}{e.change.toFixed(2)} ({e.changePct>=0?'+':''}{e.changePct.toFixed(2)}%) vs prior close</p>}
    <p className="mt-1 text-[10px] muted">EODHD · close {e.date}{result.fetchedAt?` · updated ${ts(result.fetchedAt)}`:''}</p>
    {q&&<p className="mt-1 text-[10px] muted flex items-center gap-1"><DataLabel value="Delayed"/> {fmt(q.price,result.currency)} · {ts(q.asOf)}</p>}</div>;
}

export function RealPriceChart({symbol,withQuote=true}:{symbol:string|null;withQuote?:boolean}){
  const {user}=useAuth();const q=usePrices(symbol,withQuote);const [period,setPeriod]=useState('1Y');
  if(!symbol) return <MarketUnavailable reason="No verified EODHD symbol for this company."/>;
  if(!user) return <div className="empty-state"><h2>Sign in to load market data</h2><p>Real EODHD prices are available to signed-in users.</p><Button asChild variant="outline" size="sm"><Link to="/login">Sign in</Link></Button></div>;
  if(q.isLoading) return <p className="muted text-xs py-16 text-center">Loading EODHD prices for {symbol}…</p>;
  const r=q.data;
  if(!r||!r.ok) return <MarketUnavailable reason={r&&!r.ok?r.error:'The price request failed.'}/>;
  const data=sliceByPeriod(r.series,period).map(b=>({date:b.date,value:b.adjClose??b.close}));
  const first=r.series[0]!.date;const coveredDays=(Date.parse(r.lastTradingDate)-Date.parse(first))/86400_000;
  const want=CHART_PERIOD_DAYS[period];const partial=want!=null&&want>coveredDays+5;
  return <>
    <div className="chart-toolbar"><div className="segments">{PERIODS.map(p=><Button key={p} variant="ghost" size="sm" className={p===period?'selected':''} onClick={()=>setPeriod(p)}>{p}</Button>)}</div></div>
    {period==='1D'?<div className="py-10 text-center">
      <p className="muted text-xs mb-2">No intraday data on this plan. Showing the latest provider values.</p>
      <p className="mono text-2xl">{fmt(r.quote?.price??r.series[r.series.length-1]!.close,r.currency)}</p>
      <p className="muted text-xs mt-2">{r.quote?<>Delayed quote · {ts(r.quote.asOf)}</>:<>EOD close · {r.lastTradingDate}</>}</p>
    </div>:<div className="chart-box large"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{top:12,right:8,bottom:0,left:0}}>
      <defs><linearGradient id="real-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={.18}/><stop offset="100%" stopColor="var(--primary)" stopOpacity={0}/></linearGradient></defs>
      <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4"/>
      <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{fill:'var(--muted-foreground)',fontSize:9}} minTickGap={50}/>
      <YAxis domain={['auto','auto']} tickLine={false} axisLine={false} tick={{fill:'var(--muted-foreground)',fontSize:9}} width={48}/>
      <Tooltip contentStyle={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:5,fontSize:11}} formatter={(v:number)=>[fmt(v,r.currency),'Adj. close']}/>
      <Area type="linear" dataKey="value" stroke="var(--primary)" fill="url(#real-area)" strokeWidth={1.6} isAnimationActive={false}/>
    </AreaChart></ResponsiveContainer></div>}
    <div className="chart-legend"><span><DataLabel value="EOD"/></span><span>Source: EODHD · {r.symbol}</span><span>Currency: {r.currency}</span><span>Last trading day: {r.lastTradingDate}</span>{r.fetchedAt&&<span>Updated {ts(r.fetchedAt)}</span>}<span>{r.series.length} daily bars stored</span></div>
    {partial&&<p className="muted text-xs mt-2">History available from {first} only (EODHD plan limit). Earlier data is not shown or estimated.</p>}
  </>;
}
