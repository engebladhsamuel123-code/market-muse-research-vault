import {createFileRoute} from '@tanstack/react-router';
import {Watchlist} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/watchlist')({head:()=>pageHead('Watchlist','Manage your private stock watchlist and saved alert conditions.'),component:Watchlist});
