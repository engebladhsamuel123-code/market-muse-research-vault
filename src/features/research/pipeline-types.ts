import type {AgentOutput,agentIds} from './contracts';
import type {EvidenceItem} from './evidence';
import type {Dimension,Flag,Verdict} from './verdict';
export type AgentId=(typeof agentIds)[number];
export type AgentRun={id:AgentId;label:string;state:'ready'|'not_connected'|'insufficient_data';reason?:string;output?:AgentOutput};
export type PipelineResult={
  symbol:string;asOf:string;calculationDate:string;model:string|null;
  verdict:Verdict;finalScore:number|null;quantScore:number|null;penalty:number;riskAdjustment:number;notes:string[];
  flags:Flag[];covered:Dimension[];missing:Dimension[];agents:AgentRun[];evidence:EvidenceItem[];llmUsed:boolean;
};
export type PipelineResponse={ok:true;result:PipelineResult}|{ok:false;error:string};
