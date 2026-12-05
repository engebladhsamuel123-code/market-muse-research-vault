import {streamMessage} from '@lovable.dev/ai-gateway';
export const NEWS_MODEL='anthropic/claude-haiku-5-5' as const;
export async function newsJson(system:string,input:unknown):Promise<unknown>{
 const stream=await streamMessage({model:NEWS_MODEL,max_tokens:5000,system,thinking:{type:'disabled'},messages:[{role:'user',content:JSON.stringify(input)}]});let text='';
 for await(const event of stream)if(event.type==='content_block_delta'&&event.delta.type==='text_delta')text+=event.delta.text;
 return JSON.parse(text.replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''));
}
