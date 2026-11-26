import type { BuiltGroupGraph, ExecutionOrderResult, ExecutionStep, IncomingBranchContext, WorkingGraphNode } from "@/lib/types/graph.type.lib";
import { GraphCycleError } from "../error/graph.error.lib";

export function computeExecutionOrder(graph: BuiltGroupGraph): ExecutionOrderResult {
  if (graph.hasCycle) {
    throw new GraphCycleError();
  }

  const remainingInDegree = new Map<string, number>();
  const readyQueue: WorkingGraphNode[] = [];

  for (const node of graph.nodes) {
    remainingInDegree.set(node.id, node.inDegree);
    if (node.inDegree === 0) {
      readyQueue.push(node);
    }
  }

  const orderedNodes: WorkingGraphNode[] = [];

  while (readyQueue.length > 0) {
    const current = readyQueue.shift()!;
    orderedNodes.push(current);

    const outgoing = graph.outgoingEdgesByNode.get(current.id) ?? [];
    for (const edge of outgoing) {
      const target = graph.nodesById.get(edge.target);
      if (!target) continue;

      const nextDeg = (remainingInDegree.get(target.id) ?? 0) - 1;
      remainingInDegree.set(target.id, nextDeg);

      if (nextDeg === 0) {
        readyQueue.push(target);
      }
    }
  }

  // Double-check completeness in case graph.hasCycle wasn't set by caller
  if (orderedNodes.length !== graph.nodes.length) {
    throw new Error("this diagram has a cycle");
  }

  const steps: ExecutionStep[] = orderedNodes.map((node, index) => {
    const incomingEdges = graph.incomingEdgesByNode.get(node.id) ?? [];
    const upstreamNodeIds = Array.from(
      new Set(incomingEdges.map((e) => e.source))
    );

    const branchContexts: IncomingBranchContext[] = [];
    for (const edge of incomingEdges) {
      const sourceNode = graph.nodesById.get(edge.source);
      if (sourceNode && sourceNode.type === "branch") {
        branchContexts.push({
          branchNodeId: sourceNode.id,
          condition: sourceNode.condition ?? "",
          edgeLabel: typeof edge.label === "string" ? edge.label : null,
        });
      }
    }

    return {
      stepIndex: index,
      node,
      shouldGenerate: node.type === "function",
      upstreamNodeIds,
      incomingEdges,
      branchContexts,
    };
  });

  return {
    orderedNodes,
    steps,
    entryNodeIds: graph.entryNodeIds,
    exitNodeIds: graph.exitNodeIds,
  };
}