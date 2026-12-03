import { resolveNodeContext } from "./context.resolver.interface";
import { renderNodePrompt } from "./prompt.renderer.interface";
import type { StepExecutor } from "./types.interface";

export const executeGenerationStep: StepExecutor = async ({
  payload,
  step,
  generatedByNodeId,
  emitProgress,
}) => {
  
  const resolvedContext = resolveNodeContext(payload, step, generatedByNodeId);

  const prompt = renderNodePrompt(resolvedContext);

  emitProgress({
    type: "step-prompt-rendered",
    stepIndex: step.stepIndex,
    nodeId: step.node.id,
    label: step.node.label,
    prompt,
  } as never);

  return {
    code: `// Placeholder for ${step.node.label}\n/*\n${prompt}\n*/`,
    attempts: 1,
  };
};