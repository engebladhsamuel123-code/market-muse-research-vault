import {describe,expect,it} from 'vitest';
import {bearFlags,decideVerdict,type BearMetrics,type Dimension} from './verdict';
const base={quantScore:80,riskScore:80,volatilityPct:20,flags:[]};
const covered=(...dimensions:Dimension[])=>dimensions;
describe('BUY evidence gates',()=>{
  it('keeps BUY impossible without fundamentals or valuation, even with four covered dimensions',()=>{
    const d=decideVerdict({...base,covered:covered('momentum','risk','sentiment','macro')});
    expect(d.verdict).toBe('WATCH');expect(d.notes.join(' ')).toContain('fundamentals or valuation');
  });
  it('allows BUY with three dimensions including fundamentals',()=>{
    expect(decideVerdict({...base,covered:covered('momentum','risk','fundamentals')}).verdict).toBe('BUY');
  });
  it('allows BUY with three dimensions including valuation',()=>{
    expect(decideVerdict({...base,covered:covered('momentum','risk','valuation')}).verdict).toBe('BUY');
  });
  it('still requires three dimensions when fundamentals are covered',()=>{
    expect(decideVerdict({...base,covered:covered('momentum','fundamentals')}).verdict).toBe('WATCH');
  });
  it('keeps the volatility hard limit',()=>{
    expect(decideVerdict({...base,volatilityPct:81,covered:covered('momentum','risk','fundamentals')}).verdict).toBe('AVOID');
  });
});
const metrics:BearMetrics={price_vs_sma50:null,price_vs_sma200:null,rsi14:null,macd_histogram:null,volatility_20d:null,max_drawdown:null,rs_3m:null,return_6m:null};
describe('new real-data bear flags',()=>{
  it('flags negative sentiment shift and recent average with severity 2',()=>{
    expect(bearFlags({...metrics,sentiment_shift:-.21}).find(f=>f.id==='sentiment_shift_negative')?.severity).toBe(2);
    expect(bearFlags({...metrics,sentiment_recent:-.21}).find(f=>f.id==='sentiment_negative')?.severity).toBe(2);
  });
  it('flags net insider selling with severity 1',()=>{
    expect(bearFlags({...metrics,insider_net_90d:-1}).find(f=>f.id==='insider_net_selling')?.severity).toBe(1);
  });
  it('flags a macro headwind with severity 1 and keeps existing flags',()=>{
    const flags=bearFlags({...metrics,rsi14:75,macro_regime:'headwind'});
    expect(flags.find(f=>f.id==='macro_headwind')?.severity).toBe(1);expect(flags.some(f=>f.id==='rsi_high')).toBe(true);
  });
});
