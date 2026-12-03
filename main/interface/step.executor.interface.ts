import { resolveNodeContext } from "./context.resolver.interface";
import { renderNodePrompt } from "./prompt.renderer.interface";
import type { StepExecutor } from "./types.interface";
import { createOllamaGenerator } from "./ollama.adapter";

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

  const adapater = createOllamaGenerator({model:"gpt-oss:20b"});

  const code = await adapater(prompt);
  console.log(code);

  return {
    code,
    attempts: 1,
  };
};