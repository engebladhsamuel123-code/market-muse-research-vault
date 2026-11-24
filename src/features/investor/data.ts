export type Scores = { momentum: number; fundamentals: number; valuation: number; sentiment: number; macro: number; risk: number };
export const weights: Scores = { momentum: .20, fundamentals: .25, valuation: .15, sentiment: .15, macro: .15, risk: .10 };
export function weightedScore(scores: Scores, w: Scores = weights) { return Math.round((Object.keys(w) as (keyof Scores)[]).reduce((total, key) => total + scores[key] * w[key], 0)); }
export type Stock = { ticker: string; name: string; sector: string; country: string; currency: string; cap: number; scores: Scores; risk: 'LOW' | 'MEDIUM' | 'HIGH'; score: number; isDemo: true };
const catalog = [
 ['NVDA','NVIDIA Corporation','Technology','United States','USD',3200,96,94,64,91,84,68,'MEDIUM'],
 ['AVGO','Broadcom Inc.','Technology','United States','USD',810,91,93,74,88,84,75,'MEDIUM'],
 ['MSFT','Microsoft Corporation','Technology','United States','USD',3100,83,96,72,85,84,88,'LOW'],
 ['ABB','ABB Ltd.','Industrials','Switzerland','CHF',98,87,89,82,82,81,83,'LOW'],
 ['JPM','JPMorgan Chase & Co.','Financials','United States','USD',640,81,90,86,79,80,82,'LOW'],
 ['XOM','Exxon Mobil Corporation','Energy','United States','USD',490,79,88,90,76,78,82,'MEDIUM'],
 ['ASML','ASML Holding N.V.','Technology','Netherlands','EUR',290,86,93,65,84,79,73,'MEDIUM'],
 ['SAAB-B','Saab AB','Industrials','Sweden','SEK',28,94,85,57,86,82,68,'HIGH'],
 ['AAPL','Apple Inc.','Technology','United States','USD',2900,76,91,63,80,84,85,'LOW'],
 ['AMZN','Amazon.com Inc.','Consumer cyclical','United States','USD',1900,87,86,70,87,81,73,'MEDIUM'],
 ['GOOGL','Alphabet Inc.','Communication','United States','USD',2100,80,92,85,77,82,78,'MEDIUM'],
 ['META','Meta Platforms Inc.','Communication','United States','USD',1300,89,90,73,86,82,70,'MEDIUM'],
 ['AMD','Advanced Micro Devices','Technology','United States','USD',220,81,78,54,84,83,58,'HIGH'],
 ['VOLV-B','Volvo AB','Industrials','Sweden','SEK',52,76,83,86,72,76,80,'MEDIUM'],
 ['INVE-B','Investor AB','Financials','Sweden','SEK',93,79,88,84,75,80,88,'LOW'],
] as const;
export const stocks: Stock[] = catalog.map(([ticker,name,sector,country,currency,cap,momentum,fundamentals,valuation,sentiment,macro,riskScore,risk]) => { const scores = {momentum,fundamentals,valuation,sentiment,macro,risk:riskScore}; return {ticker,name,sector,country,currency,cap,scores,risk,score:weightedScore(scores),isDemo:true as const}; }).sort((a,b)=>b.score-a.score);
export const markets = [
 {symbol:'SPX',name:'S&P 500',value:'5,842.47',change:1.24}, {symbol:'IXIC',name:'Nasdaq',value:'18,426.32',change:1.78}, {symbol:'OMXS30',name:'OMX Stockholm 30',value:'2,564.18',change:.63},
 {symbol:'STOXX',name:'STOXX Europe 600',value:'508.72',change:.41}, {symbol:'BTC',name:'Bitcoin',value:'$67,842.50',change:2.36}, {symbol:'XAU',name:'Gold',value:'$2,654.80',change:-.32},
 {symbol:'WTI',name:'Crude Oil',value:'$71.24',change:-1.16}, {symbol:'EUR/USD',name:'Euro / US Dollar',value:'1.0842',change:.18}, {symbol:'USD/SEK',name:'US Dollar / Swedish Krona',value:'10.6248',change:-.24},
];
// Deterministic synthetic development fixtures; not a historical series or real quotes.
export function demoSeries(seed=0, count=60) { return Array.from({length:count},(_,i)=>({ day: i+1, value: +(100+i*.36+Math.sin(i*.7+seed)*1.8+Math.cos(i*1.8+seed)*.8).toFixed(2), benchmark:+(100+i*.18+Math.sin(i*.45)*.8).toFixed(2) })); }
export const demoNews = [
 {headline:'Semiconductor demand and infrastructure spending in focus',source:'Sample market brief',ticker:'NVDA',sector:'Technology',sentiment:'BULLISH',time:'Sample 09:30',importance:'HIGH'},
 {headline:'Investors assess the path ahead for global interest rates',source:'Sample macro brief',ticker:'MACRO',sector:'Macro',sentiment:'NEUTRAL',time:'Sample 08:45',importance:'HIGH'},
 {headline:'European industrials: order books and margin resilience',source:'Sample sector brief',ticker:'ABB',sector:'Industrials',sentiment:'BULLISH',time:'Sample 08:15',importance:'MEDIUM'},
 {headline:'Energy sector faces a shifting supply-demand balance',source:'Sample sector brief',ticker:'XOM',sector:'Energy',sentiment:'BEARISH',time:'Sample 07:50',importance:'MEDIUM'},
];
export const agents = ['Market researcher','Fundamental analyst','Technical analyst','Sentiment analyst','Macro analyst','Bear case analyst','Risk manager','Portfolio manager'];
export type AgentResult = { ticker:string; score:number; confidence:number; risk:'LOW'|'MEDIUM'|'HIGH'; bullish_factors:string[]; bearish_factors:string[]; catalysts:string[]; risks:string[]; thesis:string; change_conditions:string[]; sourceIds:string[]; asOf:string; model:string };
export type DataEnvelope<T> = { data:T; provenance:'real'|'demo'|'calculated'|'ai'; source:string; asOf:string; };
export interface MarketDataProvider { getPrices(ticker:string):Promise<DataEnvelope<{timestamp:string;close:number}[]>>; getFundamentals(ticker:string):Promise<DataEnvelope<Record<string,number>>>; }
export interface AnalysisProvider { analyze(ticker:string):Promise<DataEnvelope<AgentResult>>; }
export const connectionStatus = { market:'not_connected', ai:'not_connected', backtesting:'not_connected' } as const;
