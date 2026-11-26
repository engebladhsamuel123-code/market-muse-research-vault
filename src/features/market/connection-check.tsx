import {useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {Button} from '@/components/ui/button';
import {useAuth} from '@/features/investor/auth';
import {checkMarketDataCredentials} from './market.functions';
type Result=Awaited<ReturnType<typeof checkMarketDataCredentials>>;
export function MarketConnectionCheck(){
  const {user}=useAuth();const check=useServerFn(checkMarketDataCredentials);const [busy,setBusy]=useState(false);const [result,setResult]=useState<Result|null>(null);
  const run=async()=>{setBusy(true);try{setResult(await check());}catch{setResult({ok:false,error:'Could not reach the server',checkedAt:new Date().toISOString()});}finally{setBusy(false);}};
  return <div className="setting-row items-start"><div>Market data API · EODHD<p>Daily EOD history and delayed quotes</p>
    {result&&(result.ok?<p className="positive mt-2" role="status">Connected · {result.plan} plan · {result.used}/{result.limit} requests used today</p>:<p className="negative mt-2" role="alert">Connection failed: {result.error}</p>)}</div>
    <Button variant="outline" size="sm" disabled={busy||!user} title={user?undefined:'Sign in to check'} onClick={run}>{busy?'Checking…':'Check connection'}</Button></div>;
}
