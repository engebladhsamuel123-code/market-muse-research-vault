import {createFileRoute} from '@tanstack/react-router';
import {Dashboard} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/')({head:()=>pageHead('Dashboard','Cross-asset market overview, demo opportunity rankings and investment research in AI Investor.'),component:Dashboard});
