import {createFileRoute} from '@tanstack/react-router';
import {StockAnalysis} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/stock/$ticker')({head:({params})=>pageHead(`${params.ticker} Research`,`Stock research, scoring breakdown and connection status for ${params.ticker} in AI Investor.`),component:StockPage});
function StockPage(){const {ticker}=Route.useParams();return <StockAnalysis ticker={ticker}/>;}
