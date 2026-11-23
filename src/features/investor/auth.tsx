import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import type {User} from '@supabase/supabase-js';
import {supabase} from '@/integrations/supabase/client';
import {useQueryClient} from '@tanstack/react-query';
const AuthContext = createContext<{user:User|null;loading:boolean}>({user:null,loading:true});
export function AuthProvider({children}:{children:ReactNode}) {const [user,setUser]=useState<User|null>(null);const [loading,setLoading]=useState(true);const client=useQueryClient();useEffect(()=>{let active=true; const verify=async()=>{const {data}=await supabase.auth.getUser();if(active){setUser(data.user);setLoading(false);}};const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{client.removeQueries({predicate:q=>q.queryKey[0]==='private'});void verify();});void verify();return()=>{active=false;subscription.unsubscribe();};},[client]);return <AuthContext.Provider value={{user,loading}}>{children}</AuthContext.Provider>}
export const useAuth=()=>useContext(AuthContext);
