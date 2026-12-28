"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeGenerationStep = void 0;
const context_resolver_interface_1 = require("./context.resolver.interface");
const prompt_renderer_interface_1 = require("./prompt.renderer.interface");
const ollama_adapter_1 = require("./ollama.adapter");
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
    const adapater = (0, ollama_adapter_1.createOllamaGenerator)({ model: "gpt-oss:20b", baseUrl: "ht" });
    const code = await adapater(prompt);
    console.log(code);
    return {
        code,
        attempts: 1,
    };
};
exports.executeGenerationStep = executeGenerationStep;
