/** Server-only. Model calls go through Lovable's AI gateway; the key never reaches the browser. */
const GATEWAY='https://ai.gateway.lovable.dev/v1/chat/completions';
export const DEFAULT_MODEL='google/gemini-2.5-flash';
export class NotConnectedError extends Error{constructor(){super('AI gateway not configured (LOVABLE_API_KEY missing)');}}
export class GatewayError extends Error{}
/** Asks for exactly one JSON object. Throws NotConnectedError without a key, GatewayError on any other failure. */
export async function chatJson(i:{system:string;user:string;model?:string;timeoutMs?:number}):Promise<{json:unknown;model:string}>{
  const key=process.env['LOVABLE_API_KEY'];if(!key)throw new NotConnectedError();
  const model=i.model??process.env['AGENT_MODEL']??DEFAULT_MODEL;
  const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),i.timeoutMs??60_000);
  try{
    const res=await fetch(GATEWAY,{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json',Authorization:`Bearer ${key}`},
      body:JSON.stringify({model,temperature:.2,response_format:{type:'json_object'},messages:[{role:'system',content:i.system},{role:'user',content:i.user}]})});
    if(res.status===429)throw new GatewayError('AI gateway rate limit reached, try again shortly');
    if(res.status===402)throw new GatewayError('AI credits exhausted');
    if(!res.ok)throw new GatewayError(`AI gateway error ${res.status}`);
    const body=await res.json() as {choices?:{message?:{content?:string}}[]};
    const text=body.choices?.[0]?.message?.content;if(!text)throw new GatewayError('Empty model response');
    const a=text.indexOf('{'),b=text.lastIndexOf('}');if(a<0||b<=a)throw new GatewayError('Model did not return JSON');
    try{return {json:JSON.parse(text.slice(a,b+1)),model};}catch{throw new GatewayError('Model returned invalid JSON');}
  }catch(e){
    if(e instanceof GatewayError||e instanceof NotConnectedError)throw e;
    if(e instanceof Error&&e.name==='AbortError')throw new GatewayError('AI request timed out');
    throw new GatewayError('AI request failed');
  }finally{clearTimeout(timer);}
}
