import {createFileRoute} from '@tanstack/react-router';
import {Portfolio} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/portfolio')({head:()=>pageHead('Portfolio','Record holdings manually and review investment cost basis and exposure.'),component:Portfolio});
