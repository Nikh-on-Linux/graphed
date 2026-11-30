import type { Edge } from "@xyflow/react";
import type {
  EditorNode,
  FunctionGroup,
} from "@/lib/types/functiongroup.type.lib";
import type { Project } from "@/lib/types/project.type.lib";
import type {
  BuiltGroupGraph,
  GraphNodeType,
  PortSpec,
  WorkingGraphNode,
} from "@/lib/types/graph.type.lib";
import { getFunctionGroupStore } from "@/lib/registry/functiongroup.registry.lib";
import { getProjectStore } from "@/lib/registry/project.registry.lib";
import { GroupNotFoundError } from "@/lib/error/graph.error.lib";

function formatProjectContext(project: Project | null): string {
  if (!project) return "";
  return [
    project.name ? `Project: ${project.name}` : "",
    project.description ? project.description : "",
  ]
    .filter(Boolean)
    .join(" — ");
}

function resolveTargetFile(group: FunctionGroup): string {
  const rawFile = (group as FunctionGroup & { file?: unknown }).file;
  if (typeof rawFile === "string" && rawFile.trim()) {
    return rawFile.trim();
  }

  const slug = (group.name || "untitled-group")
    .toLowerCase()
    .replace(/[^a-z0-9_\-\/]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${slug || "group"}.ts`;
}

function normalizeNode(editorNode: EditorNode): WorkingGraphNode {
  const data = (editorNode.data ?? {}) as Record<string, unknown>;
  const type: GraphNodeType = data.type === "branch" ? "branch" : "function";

  const inputs: PortSpec[] = Array.isArray(data.inputs)
    ? (data.inputs as PortSpec[])
    : [];
  const outputs: PortSpec[] = Array.isArray(data.outputs)
    ? (data.outputs as PortSpec[])
    : [];

  return {
    id: editorNode.id,
    type,
    label:
      typeof data.label === "string" && data.label.trim()
        ? data.label.trim()
        : editorNode.id,
    description: typeof data.description === "string" ? data.description : "",
    condition:
      typeof data.condition === "string" ? data.condition : undefined,
    inputs,
    outputs,
    incomingEdges: [],
    outgoingEdges: [],
    inDegree: 0,
    outDegree: 0,
    raw: editorNode,
  };
}

export function buildGroupGraphFromSnapshots(
  projectId: string,
  groupId: string,
  project: Project | null,
  group: FunctionGroup
): BuiltGroupGraph {
  const nodesById = new Map<string, WorkingGraphNode>();
  const nodes: WorkingGraphNode[] = [];
  const incomingEdgesByNode = new Map<string, Edge[]>();
  const outgoingEdgesByNode = new Map<string, Edge[]>();

  for (const rawNode of group.nodes) {
    const gNode = normalizeNode(rawNode);
    nodesById.set(gNode.id, gNode);
    nodes.push(gNode);
    incomingEdgesByNode.set(gNode.id, []);
    outgoingEdgesByNode.set(gNode.id, []);
  }

  // Only keep edges connecting two nodes inside this function group
  const validEdges = group.edges.filter(
    (edge) => nodesById.has(edge.source) && nodesById.has(edge.target)
  );

  for (const edge of validEdges) {
    const sourceNode = nodesById.get(edge.source)!;
    const targetNode = nodesById.get(edge.target)!;

    sourceNode.outgoingEdges.push(edge);
    sourceNode.outDegree += 1;
    outgoingEdgesByNode.get(edge.source)!.push(edge);

    targetNode.incomingEdges.push(edge);
    targetNode.inDegree += 1;
    incomingEdgesByNode.get(edge.target)!.push(edge);
  }

  const entryNodeIds = nodes
    .filter((gNode) => gNode.inDegree === 0)
    .map((gNode) => gNode.id);

  const exitNodeIds = nodes
    .filter((gNode) => gNode.outDegree === 0)
    .map((gNode) => gNode.id);

  return {
    projectId,
    groupId,
    projectContext: formatProjectContext(project),
    groupName: group.name,
    groupContext: group.description,
    targetFile: resolveTargetFile(group),
    nodesById,
    nodes,
    edges: validEdges,
    incomingEdgesByNode,
    outgoingEdgesByNode,
    entryNodeIds,
    exitNodeIds,
  };
}

export function buildGroupGraphFromStores(
  projectId: string,
  groupId: string
): BuiltGroupGraph {
  const project = getProjectStore(projectId).getState().project;
  const group = getFunctionGroupStore(projectId, groupId).getState().group;

  if (!group) {
    throw new GroupNotFoundError(groupId);
  }

  return buildGroupGraphFromSnapshots(projectId, groupId, project, group);
}