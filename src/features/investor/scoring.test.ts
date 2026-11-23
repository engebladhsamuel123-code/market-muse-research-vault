import {describe,it,expect} from 'vitest';
import {weightedScore,weights,stocks,connectionStatus} from './data';
describe('Research rules',()=>{
 it('weights momentum at 20 percent',()=>expect(weightedScore({momentum:100,fundamentals:0,valuation:0,sentiment:0,macro:0,risk:0})).toBe(20));
 it('weights fundamentals at 25 percent',()=>expect(weightedScore({momentum:0,fundamentals:100,valuation:0,sentiment:0,macro:0,risk:0})).toBe(25));
 it.each(['valuation','sentiment','macro'] as const)('weights %s at 15 percent',key=>expect(weightedScore({momentum:0,fundamentals:0,valuation:0,sentiment:0,macro:0,risk:0,[key]:100})).toBe(15));
 it('weights risk quality at 10 percent',()=>expect(weightedScore({momentum:0,fundamentals:0,valuation:0,sentiment:0,macro:0,risk:100})).toBe(10));
 it('weights sum to 100 percent',()=>expect(Object.values(weights).reduce((a,b)=>a+b,0)).toBe(1));
 it('includes the requested 15 company universe',()=>expect(stocks.map(s=>s.ticker).sort()).toEqual(['NVDA','MSFT','AAPL','AMZN','GOOGL','META','AVGO','AMD','ABB','SAAB-B','VOLV-B','INVE-B','JPM','XOM','ASML'].sort()));
 it('never presents demo scores as real data',()=>expect(stocks.every(s=>s.isDemo)).toBe(true));
 it('does not fabricate AI or backtests',()=>expect(connectionStatus).toEqual({market:'not_connected',ai:'not_connected',backtesting:'not_connected'}));
});
