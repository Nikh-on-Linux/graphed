import type { LinkedNodeContext, ResolvedNodeContext } from "./types.interface";
import type { PortSpec } from "../../render/lib/types/graph.type.lib";

function formatPorts(ports: PortSpec[]): string {
  if (ports.length === 0) return "none";
  return ports.map((p) => `${p.name}: ${p.type}`).join(", ");
}

function formatLinkedNode(
  node: LinkedNodeContext,
  direction: "parent" | "child"
): string {
  const lines: string[] = [
    `- ${node.label} (${node.type}, id: ${node.nodeId})`,
    `  Description: ${node.description || "none"}`,
    `  Inputs: ${formatPorts(node.inputs)}`,
    `  Outputs: ${formatPorts(node.outputs)}`,
  ];

  if (node.edgeLabel) {
    lines.push(
      direction === "parent"
        ? `  Incoming Edge Label: ${node.edgeLabel}`
        : `  Outgoing Edge Label: ${node.edgeLabel}`
    );
  }

  if (node.condition) {
    lines.push(`  Condition: ${node.condition}`);
  }

  if (direction === "parent" && node.generatedCode) {
    lines.push(`  Generated Code:\n${node.generatedCode}`);
  }

  return lines.join("\n");
}

export function renderNodePrompt(ctx: ResolvedNodeContext): string {
  const sections: string[] = [];

  // 1. Project & Group Context
  sections.push(
    [
      "=== CONTEXT ===",
      `Project: ${ctx.projectContext || "none"}`,
      `Group: ${ctx.groupName} (${ctx.groupContext || "none"})`,
      ...(ctx.targetFile ? [`Target File: ${ctx.targetFile}`] : []),
    ].join("\n")
  );

  // 2. Target Node Contract
  const branchSummary =
    ctx.branchContexts.length > 0
      ? ctx.branchContexts
          .map(
            (b) =>
              `- branch ${b.branchNodeId}${b.edgeLabel ? ` [${b.edgeLabel}]` : ""}${b.condition ? `: ${b.condition}` : ""}`
          )
          .join("\n")
      : "none";

  sections.push(
    [
      "=== TARGET NODE ===",
      `Name: ${ctx.currentNode.label}`,
      `Type: ${ctx.currentNode.type}`,
      `Description: ${ctx.currentNode.description || "none"}`,
      `Inputs: ${formatPorts(ctx.currentNode.inputs)}`,
      `Outputs: ${formatPorts(ctx.currentNode.outputs)}`,
      `Incoming Branches:\n${branchSummary}`,
    ].join("\n")
  );

  // 3. Parent Nodes (Upstream -> Current)
  const parentsBlock =
    ctx.parentNodes.length > 0
      ? ctx.parentNodes.map((p) => formatLinkedNode(p, "parent")).join("\n\n")
      : "none";

  sections.push(`=== PARENT NODES (UPSTREAM -> CURRENT) ===\n${parentsBlock}`);

  // 4. Child Nodes (Current -> Downstream)
  const childrenBlock =
    ctx.childNodes.length > 0
      ? ctx.childNodes.map((c) => formatLinkedNode(c, "child")).join("\n\n")
      : "none";

  sections.push(`=== CHILD NODES (CURRENT -> DOWNSTREAM) ===\n${childrenBlock}`);

  // 5. Output Contract
  sections.push(
    [
      "=== OUTPUT CONTRACT ===",
      `Implement "${ctx.currentNode.label}" so its outputs satisfy downstream consumers and align with upstream parent outputs.`,
      "Return only valid code without markdown fences or explanatory text.",
    ].join("\n")
  );

  return sections.join("\n\n");
}