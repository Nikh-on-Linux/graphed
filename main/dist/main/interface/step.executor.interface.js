"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeGenerationStep = void 0;
const context_resolver_interface_1 = require("./context.resolver.interface");
const prompt_renderer_interface_1 = require("./prompt.renderer.interface");
const executeGenerationStep = async ({ payload, step, generatedByNodeId, emitProgress, }) => {
    const resolvedContext = (0, context_resolver_interface_1.resolveNodeContext)(payload, step, generatedByNodeId);
    const prompt = (0, prompt_renderer_interface_1.renderNodePrompt)(resolvedContext);
    emitProgress({
        type: "step-prompt-rendered",
        stepIndex: step.stepIndex,
        nodeId: step.node.id,
        label: step.node.label,
        prompt,
    });
    return {
        code: `// Placeholder for ${step.node.label}\n/*\n${prompt}\n*/`,
        attempts: 1,
    };
};
exports.executeGenerationStep = executeGenerationStep;
