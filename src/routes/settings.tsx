import {createFileRoute} from '@tanstack/react-router';
import {Settings} from '@/features/investor/views';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/settings')({head:()=>pageHead('Settings','Manage your private investor profile, research preferences and connection status.'),component:Settings});
