import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import type {PipelineResponse} from './pipeline-types';
// Signed-in only. Uses stored real prices; the model never sees anything except calculated evidence.
export const runAgentResearch=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({symbol:z.string().regex(/^[A-Z0-9-]{1,15}\.[A-Z]{1,6}$/)}).parse(d)).handler(async({data}):Promise<PipelineResponse>=>{
  const {runPipeline}=await import('./pipeline.server');
  try{return await runPipeline(data.symbol);}
  catch(e){console.error('runAgentResearch',data.symbol,e);return {ok:false,error:'Research pipeline failed'};}
});
