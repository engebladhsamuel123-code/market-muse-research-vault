import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {BrainCircuit} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {useAuth} from '@/features/investor/auth';
import {SectionTitle,EmptyState} from '@/features/investor/primitives';
import {runAgentResearch} from './pipeline.functions';
import type {AgentRun,PipelineResult} from './pipeline-types';
const verdictClass=(v:string)=>v==='BUY'?'positive':v==='AVOID'?'negative':'warning';
const List=({title,items}:{title:string;items:string[]})=>items.length?<div className="mt-3"><p className="muted text-xs mb-1">{title}</p><ul className="text-sm list-disc pl-4">{items.map(i=><li key={i}>{i}</li>)}</ul></div>:null;
function AgentCard({a}:{a:AgentRun}){
  const o=a.output;
  return <div className="setting-row" style={{display:'block'}} data-testid={`agent-${a.id}`}>
    <div className="flex justify-between gap-2"><strong>{a.label}</strong><span className={`tag ${a.state==='ready'?'positive':'muted'}`}>{a.state==='ready'?`confidence: ${o?.confidence}`:a.state==='not_connected'?'NOT CONNECTED':'NO RESULT'}</span></div>
    {a.state!=='ready'&&<p className="muted text-xs mt-1">{a.reason}</p>}
    {o&&<><p className="text-sm mt-2">{o.thesis}</p><List title="For" items={o.bullishFactors}/><List title="Against" items={o.bearishFactors}/><List title="Catalysts" items={o.catalysts}/><List title="Risks" items={o.risks}/><List title="What would change this view" items={o.changeConditions}/><p className="muted text-xs mt-2">Horizon: {o.investmentHorizon} · cites {o.evidencePointIds.length} evidence points</p></>}
  </div>;
}
function Body({r}:{r:PipelineResult}){
  return <>
    <div className="setting-row"><strong>Verdict</strong><span className={`tag ${verdictClass(r.verdict)}`} data-testid="agent-verdict">{r.verdict.replace('_',' ')}{r.finalScore!=null?` · ${Math.round(r.finalScore)} / 100`:''}</span></div>
    <p className="text-sm mt-2">Rule-based: Quant Score {r.quantScore==null?'unavailable':Math.round(r.quantScore)} − bear-flag penalty {r.penalty.toFixed(0)} − risk adjustment {r.riskAdjustment.toFixed(0)}. The AI agents can only lower the verdict, never raise it.</p>
    {r.notes.map(n=><p key={n} className="text-sm mt-2 warning">{n}</p>)}
    <List title="Rule-based bear flags (always computed)" items={r.flags.map(f=>`${f.text} (severity ${f.severity})`)}/>
    <p className="muted text-xs mt-3">Evidence covers {r.covered.join(', ')||'nothing'}. Not covered: {r.missing.join(', ')}.</p>
    <div className="mt-4">{r.agents.map(a=><AgentCard key={a.id} a={a}/>)}</div>
    <details className="mt-4"><summary className="muted text-xs">Evidence given to the agents ({r.evidence.length} points)</summary>
      <div className="metric-list mt-2">{r.evidence.map(e=><div key={e.id}><span className="muted">{e.label} · {e.provenance}<small className="block">{e.source}</small></span><span className="mono">{e.value.toFixed(2)}</span></div>)}</div></details>
    <p className="data-count">AI-generated interpretation of calculated evidence{r.model?` (model: ${r.model})`:''}, as of {new Date(r.asOf).toLocaleString()}. Prices from EODHD up to {r.calculationDate}. Agents see only the evidence above; numbers they state must match it. Research support, not investment advice.</p>
  </>;
}
export function AgentResearch({symbol}:{symbol:string|null}){
  const {user}=useAuth();const fn=useServerFn(runAgentResearch);
  const m=useMutation({mutationFn:(s:string)=>fn({data:{symbol:s}})});
  const body=()=>{
    if(!user)return <EmptyState title="Sign in to run AI research" description="Multi-agent research is available to signed-in users, on real stored prices."/>;
    if(!symbol)return <EmptyState title="No market symbol" description="This page has no verified EODHD symbol to analyse."/>;
    return <>
      <Button variant="outline" disabled={m.isPending} onClick={()=>m.mutate(symbol)}><BrainCircuit/>{m.isPending?'Agents are working…':m.data?.ok?'Run again':'Run multi-agent research'}</Button>
      {m.isError&&<p className="muted text-sm mt-3">The request failed. Try again.</p>}
      {m.data&&!m.data.ok&&<p className="muted text-sm mt-3">{m.data.error}</p>}
      {m.data?.ok&&<div className="mt-4"><Body r={m.data.result}/></div>}
    </>;
  };
  return <section className="panel" data-testid="agent-research"><SectionTitle title="AI investment thesis"><span className="tag">AI · evidence-bound</span></SectionTitle>{body()}</section>;
}
