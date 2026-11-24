import {createFileRoute} from '@tanstack/react-router';
import {Opportunities} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/opportunities')({head:()=>pageHead('Opportunities','Screen investment research ideas by score, momentum, fundamentals, valuation and risk.'),component:Opportunities});
