import {createFileRoute} from '@tanstack/react-router';
import {MarketView} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/market')({head:()=>pageHead('Market','Explore global equities, currencies and commodities with transparent data provenance.'),component:MarketView});
