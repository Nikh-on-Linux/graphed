"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOllamaGenerator = createOllamaGenerator;
function stripCodeFences(raw) {
    const trimmed = raw.trim();
    const match = trimmed.match(/^```[a-zA-Z0-9_-]*\n([\s\S]*?)\n```$/);
    return match ? match[1].trim() : trimmed;
}
function createOllamaGenerator(config) {
    const baseUrl = (config.baseUrl ?? "http://127.0.0.1:11434").replace(/\/+$/, "");
    const timeoutMs = config.timeoutMs ?? 60000;
    return async function generateWithOllama(prompt) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const response = await fetch(`${baseUrl}/api/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: controller.signal,
                body: JSON.stringify({
                    model: config.model,
                    prompt,
                    stream: false,
                    options: {
                        temperature: config.temperature ?? 0.2,
                    },
                }),
            });
            if (!response.ok) {
                const errorText = await response.text().catch(() => "");
                throw new Error(`Ollama request failed (${response.status} ${response.statusText}): ${errorText}`);
            }
            const data = (await response.json());
            if (!data.response || !data.response.trim()) {
                throw new Error("Ollama returned an empty response.");
            }
            return stripCodeFences(data.response);
        }
        finally {
            clearTimeout(timer);
        }
    };
}
