import type { ExecutionOrderResult, WorkingGraphNode, GenerateGroupRequest, IncomingBranchContext, PortSpec } from "../../render/lib/types/graph.type.lib";

export const GRAPHED_CHANNELS = {
  executePayload: "graphed:execute-payload",
  progressStatus: "graphed:progress-status",
} as const;

export type NodeOutcomeStatus = "generated" | "skipped" | "failed";

export type NodeGenerationOutcome = {
  stepIndex: number;
  nodeId: string;
  nodeType: WorkingGraphNode["type"];
  label: string;
  status: NodeOutcomeStatus;
  code?: string;
  attempts: number;
  error?: string;
};

export type FailedNodeSummary = {
  stepIndex: number;
  nodeId: string;
  label: string;
  attempts: number;
  error: string;
};

export type ExecutionAcknowledgement = {
  acknowledged: boolean;
  ok: boolean;
  groupId?: string;
  groupName: string;
  generatedByNodeId: Record<string, string>;
  outcomes: NodeGenerationOutcome[];
  failedNodes: FailedNodeSummary[];
  batchError?: string;
};

export type ProgressStatusEvent =
  | {
      type: "run-started";
      groupName: string;
      totalSteps: number;
    }
  | {
      type: "step-started";
      stepIndex: number;
      totalSteps: number;
      nodeId: string;
      label: string;
      shouldGenerate: boolean;
    }
  | {
      type: "step-skipped";
      stepIndex: number;
      nodeId: string;
      label: string;
      reason: "branch-node" | "disabled";
    }
  | {
      type: "prompt-assembled";
      stepIndex: number;
      nodeId: string;
      prompt: string;
    }
  | {
      type: "retry-scheduled";
      stepIndex: number;
      nodeId: string;
      attempt: number;
      maxRetries: number;
      error: string;
    }
  | {
      type: "step-completed";
      stepIndex: number;
      nodeId: string;
      label: string;
      code: string;
      attempts: number;
    }
  | {
      type: "step-failed";
      stepIndex: number;
      nodeId: string;
      label: string;
      attempts: number;
      error: string;
    }
  | {
      type: "run-finished";
      ok: boolean;
      failedCount: number;
      generatedCount: number;
    };

export type StepExecutor = (params: {
  payload: GenerateGroupRequest;
  step: ExecutionOrderResult["steps"][number];
  generatedByNodeId: Record<string, string>;
  emitProgress: (event: ProgressStatusEvent) => void;
}) => Promise<{ code: string; attempts: number }>;

export type LinkedNodeContext = {
  nodeId: string;
  label: string;
  type: WorkingGraphNode["type"];
  description: string;
  inputs: PortSpec[];
  outputs: PortSpec[];
  edgeLabel?: string;
  condition?: string;
  generatedCode?: string;
};

export type ResolvedNodeContext = {
  projectContext: string;
  groupName: string;
  groupContext: string;
  targetFile?: string;
  currentNode: {
    id: string;
    label: string;
    type: WorkingGraphNode["type"];
    description: string;
    inputs: PortSpec[];
    outputs: PortSpec[];
  };
  parentNodes: LinkedNodeContext[];
  childNodes: LinkedNodeContext[];
  branchContexts: IncomingBranchContext[];
};