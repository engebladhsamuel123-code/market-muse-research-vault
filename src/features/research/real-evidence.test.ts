import {describe,expect,it} from 'vitest';
import {computeMacroRegime,type MacroObservation} from './macro-regime';
import {summarizeInsiders,type InsiderTransaction} from './insiders';

const AS_OF='2026-12-04T12:00:00Z';
const dateDaysAgo=(days:number)=>new Date(Date.parse(AS_OF)-days*86_400_000).toISOString().slice(0,10);
function macroSeries(series_id:string,values:[number,number][]):MacroObservation[]{
  return values.map(([days,value])=>({series_id,observed_at:dateDaysAgo(days),value}));
}
describe('computeMacroRegime',()=>{
  it('requires at least three series with 180 days of data',()=>{
    const rows=[...macroSeries('SECBREPOEFF',[[0,2],[200,3]]),...macroSeries('SEKUSDPMI',[[0,10],[200,9]])];
    const r=computeMacroRegime(rows);expect(r.status).toBe('insufficient_data');expect(r.macroScore).toBeNull();expect(r.coveredSeries).toHaveLength(2);
  });
  it('detects easing, inversion and SEK weakness as a headwind',()=>{
    const rows=[
      ...macroSeries('SECBREPOEFF',[[0,2],[200,3]]),
      ...macroSeries('SEKUSDPMI',[[0,11],[200,10]]),
      ...macroSeries('SEKEURPMI',[[0,11],[200,11]]),
      ...macroSeries('SEGVB2YC',[[0,3],[200,3.2]]),
      ...macroSeries('SEGVB10YC',[[0,2.5],[200,3]]),
    ];
    const r=computeMacroRegime(rows);expect(r.status).toBe('ready');expect(r.policyRateChange180d).toBe(-1);expect(r.yieldCurve10y2y).toBe(-.5);expect(r.sekUsdChange180d).toBeCloseTo(10);expect(r.macroScore).toBe(10);expect(r.regime).toBe('headwind');
  });
  it('supports easing with a positive curve and stronger SEK',()=>{
    const rows=[
      ...macroSeries('SECBREPOEFF',[[0,2],[200,3]]),...macroSeries('SEKUSDPMI',[[0,9],[200,10]]),
      ...macroSeries('SEGVB2YC',[[0,2],[200,2.5]]),...macroSeries('SEGVB10YC',[[0,3],[200,3.5]]),
    ];
    const r=computeMacroRegime(rows);expect(r.macroScore).toBe(90);expect(r.regime).toBe('supportive');
  });
});
const trade=(nature:string,days:number,volume:number|null,price:number|null,currency:string|null):InsiderTransaction=>({id:crypto.randomUUID(),nature,transaction_date:dateDaysAgo(days),volume,price,currency});
describe('summarizeInsiders',()=>{
  it('counts only acquisitions and disposals in 90 days',()=>{
    const r=summarizeInsiders([trade('Förvärv',10,100,10,'SEK'),trade('Förvärv',20,100,12,'SEK'),trade('Avyttring',30,50,15,'SEK'),trade('Tilldelning',5,999,10,'SEK'),trade('Avyttring',100,50,15,'SEK')],AS_OF);
    expect(r.buys).toBe(2);expect(r.sells).toBe(1);expect(r.net).toBe(1);expect(r.buyValueSek).toBe(2200);expect(r.sellValueSek).toBe(750);expect(r.netValueSek).toBe(1450);
  });
  it('never aggregates non-SEK values and flags incomplete SEK totals',()=>{
    const r=summarizeInsiders([trade('Förvärv',10,100,10,'USD'),trade('Avyttring',20,null,10,'SEK')],AS_OF);
    expect(r.net).toBe(0);expect(r.buyValueSek).toBe(0);expect(r.sellValueSek).toBeNull();expect(r.netValueSek).toBeNull();
  });
});
