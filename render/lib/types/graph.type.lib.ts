import type { Edge } from "@xyflow/react";
import type { EditorNode } from "./functiongroup.type.lib";

export type PortSpec = {
  id: string;
  name: string;
  type: string;
};

export type GraphNodeType = "function" | "branch";

export type WorkingGraphNode = {
  id: string;
  type: GraphNodeType;
  label: string;
  description: string;
  condition?: string;
  inputs: PortSpec[];
  outputs: PortSpec[];
  incomingEdges: Edge[];
  outgoingEdges: Edge[];
  inDegree: number;
  outDegree: number;
  raw: EditorNode;
};

export type BuiltGroupGraph = {
  projectId: string;
  groupId: string;
  projectContext: string;
  groupName: string;
  groupContext: string;
  targetFile: string;
  nodesById: Map<string, WorkingGraphNode>;
  nodes: WorkingGraphNode[];
  orderedNodes: WorkingGraphNode[];
  edges: Edge[];
  incomingEdgesByNode: Map<string, Edge[]>;
  outgoingEdgesByNode: Map<string, Edge[]>;
  entryNodeIds: string[];
  exitNodeIds: string[];
  hasCycle: boolean;
};

export type IncomingBranchContext = {
  branchNodeId: string;
  condition: string;
  edgeLabel: string | null;
};

export type ExecutionStep = {
  stepIndex: number;
  node: WorkingGraphNode;
  shouldGenerate: boolean; // false for "branch" nodes, true for "function" nodes
  upstreamNodeIds: string[];
  incomingEdges: Edge[];
  branchContexts: IncomingBranchContext[];
};

export type ExecutionOrderResult = {
  orderedNodes: WorkingGraphNode[];
  steps: ExecutionStep[];
  entryNodeIds: string[];
  exitNodeIds: string[];
};