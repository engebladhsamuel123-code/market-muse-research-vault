import {createFileRoute} from '@tanstack/react-router';
import {Backtesting} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/backtesting')({head:()=>pageHead('Backtesting','Configure research strategies for future quantitative validation without fabricated results.'),component:Backtesting});
