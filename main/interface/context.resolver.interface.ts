import type {
  GenerateGroupRequest,
  ExecutionStep,
} from "../../render/lib/types/graph.type.lib";

import type { LinkedNodeContext, ResolvedNodeContext } from "./types.interface";

export function resolveNodeContext(
  payload: GenerateGroupRequest,
  step: ExecutionStep,
  generatedByNodeId: Record<string, string>
): ResolvedNodeContext {
  const allNodes = payload.executionOrder.orderedNodes;
  const nodeById = new Map(allNodes.map((n) => [n.id, n]));
  const current = step.node;

  const incomingEdgeBySource = new Map(
    step.incomingEdges.map((edge) => [edge.source, edge])
  );

  // Parent nodes feeding into the current node
  const parentNodes: LinkedNodeContext[] = step.upstreamNodeIds.map(
    (parentId) => {
      const parent = nodeById.get(parentId);
      const edge = incomingEdgeBySource.get(parentId);
      const edgeLabel =
        typeof edge?.label === "string" ? edge.label : undefined;

      return {
        nodeId: parentId,
        label: parent?.label ?? parentId,
        type: parent?.type ?? "function",
        description: parent?.description ?? "",
        inputs: parent?.inputs ?? [],
        outputs: parent?.outputs ?? [],
        edgeLabel,
        condition: parent?.condition,
        generatedCode: generatedByNodeId[parentId],
      };
    }
  );

  // Child nodes depending on output from the current node
  const childNodes: LinkedNodeContext[] = [];
  for (const candidate of allNodes) {
    if (candidate.id === current.id) continue;

    const outgoingEdge = candidate.incomingEdges.find(
      (edge) => edge.source === current.id
    );
    if (!outgoingEdge) continue;

    const edgeLabel =
      typeof outgoingEdge.label === "string"
        ? outgoingEdge.label
        : undefined;

    childNodes.push({
      nodeId: candidate.id,
      label: candidate.label,
      type: candidate.type,
      description: candidate.description,
      inputs: candidate.inputs,
      outputs: candidate.outputs,
      edgeLabel,
      condition: candidate.condition,
      generatedCode: generatedByNodeId[candidate.id],
    });
  }

  return {
    projectContext: payload.projectContext,
    groupName: payload.groupName,
    groupContext: payload.groupContext,
    targetFile: payload.targetFile,
    currentNode: {
      id: current.id,
      label: current.label,
      type: current.type,
      description: current.description,
      inputs: current.inputs,
      outputs: current.outputs,
    },
    parentNodes,
    childNodes,
    branchContexts: step.branchContexts,
  };
}