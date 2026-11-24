import {createFileRoute} from '@tanstack/react-router';
import {ResetPassword} from '@/features/investor/login';
import {pageHead} from '@/features/investor/metadata';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Reset password','Recover your AI Investor account and set a secure new password.'),component:ResetPassword});
