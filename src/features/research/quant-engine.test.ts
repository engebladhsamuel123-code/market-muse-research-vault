import {describe,it,expect} from 'vitest';
import {calculateQuant,QUANT_WEIGHTS,band,benchmarkFor,type Bar} from './quant-engine';
function series(n:number,f:(i:number)=>number,start='2025-01-01'):Bar[]{const t0=Date.parse(start+'T00:00:00Z');return Array.from({length:n},(_,i)=>({date:new Date(t0+i*86400_000).toISOString().slice(0,10),close:f(i),adjClose:f(i)}));}
describe('Quant engine',()=>{
  it('weights are 25/25/20/15/15',()=>{expect(QUANT_WEIGHTS).toEqual({momentum:.25,trend:.25,relativeStrength:.20,risk:.15,technical:.15});});
  it('band maps 0% to 50 and clamps',()=>{expect(band(0,10)).toBe(50);expect(band(10,10)).toBe(100);expect(band(-50,10)).toBe(0);});
  it('computes exact calendar returns',()=>{const r=calculateQuant(series(400,i=>100+i));expect(r.metrics.return_1w).toBeCloseTo((499/492-1)*100,2);});
  it('does not guess SMA 200 with short history',()=>{const r=calculateQuant(series(120,i=>100+i));expect(r.metrics.sma200).toBeNull();expect(r.missing).toContain('Insufficient history for SMA 200 (needs 200 closes, have 120).');expect(r.scores.quant_score).toBeNull();});
  it('withholds the Quant Score without a benchmark',()=>{const r=calculateQuant(series(400,i=>100+i));expect(r.scores.relative_strength_score).toBeNull();expect(r.scores.quant_score).toBeNull();});
  it('computes a full score with benchmark and zero drawdown in a steady uptrend',()=>{const b=series(400,i=>100+i*.5);const r=calculateQuant(series(400,i=>100+i),{symbol:'SPY.US',bars:b});expect(r.metrics.max_drawdown).toBe(0);expect(r.metrics.rs_3m).toBeGreaterThan(0);expect(r.scores.quant_score).not.toBeNull();});
  it('maps exchanges to verified benchmarks only',()=>{expect(benchmarkFor('AAPL.US')).toBe('SPY.US');expect(benchmarkFor('VOLV-B.ST')).toBe('XACT-OMXS30.ST');expect(benchmarkFor('ASML.AS')).toBeNull();});
});
