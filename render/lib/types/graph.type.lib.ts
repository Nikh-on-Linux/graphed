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