import {createFileRoute} from '@tanstack/react-router';
import {Login} from '@/features/investor/login';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/login')({head:()=>pageHead('Sign in','Secure access to your private AI Investor workspace.'),component:Login});
