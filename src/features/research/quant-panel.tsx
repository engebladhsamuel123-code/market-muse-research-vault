import {Link} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {useAuth} from '@/features/investor/auth';
import {Meter,SectionTitle,EmptyState} from '@/features/investor/primitives';
import {getQuantAnalysis,getQuantRanking,type QuantRow} from './quant.functions';
import {QUANT_WEIGHTS} from './quant-engine';
const pct=(v:number|null,d=2)=>v==null?'—':`${v>=0?'+':''}${v.toFixed(d)}%`;
const n=(v:number|null,d=2)=>v==null?'—':v.toFixed(d);
const cls=(v:number|null)=>v==null?'':v>=0?'positive':'negative';
export const COMPONENTS=[['momentum_score','Momentum','momentum'],['trend_score','Trend','trend'],['relative_strength_score','Relative strength','relativeStrength'],['risk_score','Risk (higher = lower risk)','risk'],['technical_score','Technical','technical']] as const;
export function QuantLabel(){return <span className="tag">Quant-based — not AI analysis</span>}
export function QuantAnalysis({symbol}:{symbol:string|null}){
  const {user}=useAuth();const fn=useServerFn(getQuantAnalysis);
  const q=useQuery({queryKey:['quant',symbol],enabled:!!user&&!!symbol,staleTime:10*60_000,retry:false,queryFn:()=>fn({data:{symbol:symbol!}})});
  const body=()=>{
    if(!user)return <EmptyState title="Sign in to see Quant Analysis" description="Calculated from real EODHD prices for signed-in users."/>;
    if(!symbol)return <EmptyState title="No market symbol" description="This page has no verified EODHD symbol to analyse."/>;
    if(q.isPending)return <EmptyState title="Calculating" description="Running the quant engine on stored daily prices."/>;
    if(!q.data?.ok)return <EmptyState title="Quant Analysis unavailable" description={q.data?.error??'Could not calculate.'}/>;
    const r=q.data.row;return <QuantBody r={r}/>;
  };
  return <section className="panel" data-testid="quant-analysis"><SectionTitle title="Quant Analysis"><QuantLabel/></SectionTitle>{body()}</section>;
}
function QuantBody({r}:{r:QuantRow}){
  const metrics:[string,string,number|null][]= [
    ['Momentum · 1W / 1M',`${pct(r.return_1w)} / ${pct(r.return_1m)}`,r.return_1m],['Momentum · 3M / 6M / 1Y',`${pct(r.return_3m)} / ${pct(r.return_6m)} / ${pct(r.return_1y)}`,r.return_3m],
    ['Trend · vs SMA 20 / 50 / 200',`${pct(r.price_vs_sma20,1)} / ${pct(r.price_vs_sma50,1)} / ${pct(r.price_vs_sma200,1)}`,r.price_vs_sma200],['SMA 20 / 50 / 200',`${n(r.sma20)} / ${n(r.sma50)} / ${n(r.sma200)}`,null],
    [`Relative strength vs ${r.benchmark_symbol??'—'} · 1M / 3M / 6M / 1Y`,`${pct(r.rs_1m,1)} / ${pct(r.rs_3m,1)} / ${pct(r.rs_6m,1)} / ${pct(r.rs_1y,1)}`,r.rs_3m],
    ['Volatility · 20D / 60D (annualised)',`${n(r.volatility_20d,1)}% / ${n(r.volatility_60d,1)}%`,null],['Max drawdown (available history)',pct(r.max_drawdown,1),r.max_drawdown],
    ['RSI 14',n(r.rsi14,1),null],['MACD / signal / histogram',`${n(r.macd)} / ${n(r.macd_signal)} / ${n(r.macd_histogram)}`,r.macd_histogram]];
  return <>
    <div className="setting-row"><strong>Quant Score</strong><span className="score-pill" data-testid="quant-score">{r.quant_score==null?'Unavailable':`${Math.round(r.quant_score)} / 100`}</span></div>
    {COMPONENTS.map(([k,label,w])=><div className="weight-row" key={k}><label>{label}</label><Meter value={Math.round(r[k]??0)}/><small>{QUANT_WEIGHTS[w]*100}%</small><strong>{r[k]==null?'—':Math.round(r[k]!)}</strong></div>)}
    <p className="mt-4 text-sm">{r.explanation}</p>
    <div className="metric-list mt-4">{metrics.map(([l,v,c])=><div key={l}><span className="muted">{l}</span><span className={`mono ${cls(c)}`}>{v}</span></div>)}</div>
    {r.missing.length>0&&<div className="mt-4"><p className="muted text-xs mb-1">Unavailable metrics</p><ul className="text-xs muted list-disc pl-4">{r.missing.map(m=><li key={m}>{m}</li>)}</ul></div>}
    <p className="data-count">Calculated {new Date(r.calculated_at).toLocaleString()} from {r.observations} real EODHD daily closes ({r.history_start} → {r.calculation_date}), adjusted for splits and dividends. Benchmark: {r.benchmark_symbol??'none verified'}{r.benchmark_symbol==='XACT-OMXS30.ST'?' (ETF tracking the OMXS30 ESG index)':''}. Deterministic formula, no AI.</p>
  </>;
}
export function QuantRanking(){
  const {user}=useAuth();const fn=useServerFn(getQuantRanking);
  const q=useQuery({queryKey:['quant-ranking'],enabled:!!user,staleTime:10*60_000,retry:false,queryFn:()=>fn()});
  if(!user)return <EmptyState title="Sign in to see real Quant Scores" description="Rankings are calculated from real EODHD prices for signed-in users."/>;
  if(q.isPending)return <EmptyState title="Calculating rankings" description="Scoring every stock with stored real price history."/>;
  if(!q.data?.ok)return <EmptyState title="Ranking unavailable" description={q.data?.error??'Could not calculate.'}/>;
  const {ranked,insufficient}=q.data;
  return <div data-testid="quant-ranking"><div className="table-wrap"><table><thead><tr><th>#</th><th>Stock</th><th>Quant Score</th>{COMPONENTS.map(([k,l])=><th key={k}>{l.split(' (')[0]}</th>)}<th>Last close</th><th>As of</th></tr></thead><tbody>
    {ranked.map((r,i)=><tr key={r.stock_id}><td className="mono">{i+1}</td><td><Link to="/stock/$ticker" params={{ticker:r.stock_id}}><strong>{r.stock_id}</strong><br/><span className="muted text-xs">{r.name}</span></Link></td><td><span className="score-pill">{Math.round(r.quant_score!)}</span></td>{COMPONENTS.map(([k])=><td key={k} className="mono">{Math.round(r[k]!)}</td>)}<td className="mono">{r.latest_close?.toFixed(2)} {r.currency}</td><td className="mono text-xs">{r.calculation_date}</td></tr>)}
  </tbody></table></div>
  {ranked.length===0&&<p className="data-count">No stock has enough real history for a Quant Score yet.</p>}
  {insufficient.length>0&&<p className="data-count">Not ranked (insufficient data): {insufficient.map(r=>`${r.stock_id} — ${r.missing.find(m=>m.startsWith('Quant'))?r.missing.filter(m=>m.includes('score unavailable')).join(' '):'missing data'}`).join('; ')}</p>}
  <p className="data-count">Only stocks with stored real EODHD prices are scored. Open a stock page to load its prices. Weights: momentum 25%, trend 25%, relative strength 20%, risk 15%, technical 15%.</p></div>;
}
