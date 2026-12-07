import {beforeEach,describe,expect,it,vi} from 'vitest';
import type {MacroObservation} from './macro-regime';

const mocks=vi.hoisted(()=>({macro:vi.fn(),agent:vi.fn()}));
vi.mock('./riksbank.server',()=>({ensureMacro:mocks.macro}));
vi.mock('./quant.server',()=>({computeAndStore:vi.fn(async()=>({ok:true,row:{calculation_date:'2026-12-07',currency:'USD',quant_score:90,risk_score:80,volatility_20d:20,price_vs_sma50:0,price_vs_sma200:0,rsi14:50,macd_histogram:1,max_drawdown:-10,rs_3m:1,return_6m:5}}))}));
vi.mock('./evidence',()=>({buildQuantEvidence:()=>({points:[{id:'price',value:100}],items:[],skipped:[]})}));
vi.mock('./normalization',()=>({normalizePoints:(p:unknown)=>p}));
vi.mock('./agents',()=>({runResearchAgent:mocks.agent}));
vi.mock('./llm-agents.server',()=>({makeAgent:(id:string)=>({id})}));
vi.mock('./llm.server',()=>({NotConnectedError:class extends Error{}}));
import {runPipeline} from './pipeline.server';

const observations:MacroObservation[]=['SECBREPOEFF','SEKUSDPMI','SEKEURPMI'].flatMap(series_id=>[{series_id,observed_at:'2026-05-01',value:3},{series_id,observed_at:'2026-12-07',value:3}]);
describe('Riksbank pipeline integration',()=>{
  beforeEach(()=>{vi.clearAllMocks();mocks.agent.mockResolvedValue({status:'not_connected',reason:'AI unavailable'});});
  it('includes verified macro evidence but keeps BUY gated by fundamentals or valuation',async()=>{
    mocks.macro.mockResolvedValue(observations);
    const response=await runPipeline('AAPL.US');
    expect(response.ok).toBe(true);if(!response.ok)throw new Error(response.error);
    expect(response.result.covered).toEqual(expect.arrayContaining(['macro','momentum','risk']));
    expect(response.result.verdict).toBe('WATCH');
    expect(response.result.evidence.some(e=>e.source==='Source: Sveriges Riksbank')).toBe(true);
    expect(mocks.agent.mock.calls[0]?.[1].dataQuality.missing).not.toContain('macro (no verified Riksbank data)');
    const snapshot=mocks.agent.mock.calls[0]?.[1];
    expect(snapshot).toBeDefined();
    const macroPoints=snapshot.points.filter((p:{ticker?:string})=>p.ticker==='MACRO.SE');
    expect(macroPoints.length).toBeGreaterThan(0);
    for(const point of macroPoints){expect(Date.parse(point.timestamp)).toBeLessThanOrEqual(Date.parse(snapshot.asOf));expect(Date.parse(point.availableAt)).toBeLessThanOrEqual(Date.parse(snapshot.asOf));}
  });
  it('withholds macro evidence and coverage when fewer than three series span 180 days',async()=>{
    mocks.macro.mockResolvedValue(observations.filter(o=>o.series_id==='SECBREPOEFF'));
    const response=await runPipeline('MSFT.US');
    expect(response.ok).toBe(true);if(!response.ok)throw new Error(response.error);
    expect(response.result.covered).not.toContain('macro');
    expect(response.result.evidence).toEqual([]);
    expect(mocks.agent.mock.calls[0]?.[1].dataQuality.missing).toContain('macro (no verified Riksbank data)');
  });
});