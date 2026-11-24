import {createFileRoute} from '@tanstack/react-router';
import {AIAnalysis} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/ai-analysis')({head:()=>pageHead('AI Analysis','Structured multi-agent investment research with transparent model connection status.'),component:AIAnalysis});
