import {createFileRoute} from '@tanstack/react-router';
import {News} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/news')({head:()=>pageHead('News','Review clearly labeled sample news and sentiment in your research workspace.'),component:News});
