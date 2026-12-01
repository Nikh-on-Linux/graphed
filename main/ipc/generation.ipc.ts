import { BrowserWindow, ipcMain, type IpcMainInvokeEvent } from "electron";
import {
    GRAPHED_CHANNELS,
    type ExecutionAcknowledgement,
    type FailedNodeSummary,
    type NodeGenerationOutcome,
    type ProgressStatusEvent,
    type StepExecutor,
} from "../interface/types.interface";

import type { GenerateGroupRequest } from "../../render/lib/types/graph.type.lib"

function sendProgress(
    event: IpcMainInvokeEvent,
    progress: ProgressStatusEvent
): void {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win.isDestroyed() || event.sender.isDestroyed()) {
        return;
    }
    event.sender.send(GRAPHED_CHANNELS.progressStatus, progress);
}

function validatePayload(payload: unknown): payload is GenerateGroupRequest {
    if (!payload || typeof payload !== "object") return false;
    const candidate = payload as Partial<GenerateGroupRequest>;
    return (
        typeof candidate.projectContext === "string" &&
        typeof candidate.groupName === "string" &&
        typeof candidate.groupContext === "string" &&
        !!candidate.executionOrder &&
        Array.isArray(candidate.executionOrder.steps)
    );
}

export function registerGenerationIpc(executeStep: StepExecutor): void {
    ipcMain.removeHandler(GRAPHED_CHANNELS.executePayload);

    ipcMain.handle(
        GRAPHED_CHANNELS.executePayload,
        async (
            event,
            rawPayload: unknown
        ): Promise<ExecutionAcknowledgement> => {
            if (!validatePayload(rawPayload)) {
                return {
                    acknowledged: true,
                    ok: false,
                    groupName:
                        (rawPayload as Partial<GenerateGroupRequest>)?.groupName ?? "unknown",
                    generatedByNodeId: {},
                    outcomes: [],
                    failedNodes: [],
                    batchError:
                        "Invalid GenerateGroupRequest: expected projectContext, groupName, groupContext, and executionOrder.steps.",
                };
            }

            const payload = rawPayload;
            const steps = payload.executionOrder.steps;
            const generatedByNodeId: Record<string, string> = {};
            const outcomes: NodeGenerationOutcome[] = [];
            const failedNodes: FailedNodeSummary[] = [];

            sendProgress(event, {
                type: "run-started",
                groupName: payload.groupName,
                totalSteps: steps.length,
            });

            for (const step of steps) {
                const node = step.node;

                sendProgress(event, {
                    type: "step-started",
                    stepIndex: step.stepIndex,
                    totalSteps: steps.length,
                    nodeId: node.id,
                    label: node.label,
                    shouldGenerate: step.shouldGenerate,
                });

                if (!step.shouldGenerate) {
                    sendProgress(event, {
                        type: "step-skipped",
                        stepIndex: step.stepIndex,
                        nodeId: node.id,
                        label: node.label,
                        reason: node.type === "branch" ? "branch-node" : "disabled",
                    });

                    outcomes.push({
                        stepIndex: step.stepIndex,
                        nodeId: node.id,
                        nodeType: node.type,
                        label: node.label,
                        status: "skipped",
                        attempts: 0,
                    });
                    continue;
                }

                try {
                    const result = await executeStep({
                        payload,
                        step,
                        generatedByNodeId,
                        emitProgress: (progressEvent) => sendProgress(event, progressEvent),
                    });

                    generatedByNodeId[node.id] = result.code;

                    outcomes.push({
                        stepIndex: step.stepIndex,
                        nodeId: node.id,
                        nodeType: node.type,
                        label: node.label,
                        status: "generated",
                        code: result.code,
                        attempts: result.attempts,
                    });

                    sendProgress(event, {
                        type: "step-completed",
                        stepIndex: step.stepIndex,
                        nodeId: node.id,
                        label: node.label,
                        code: result.code,
                        attempts: result.attempts,
                    });
                } catch (err) {
                    const message =
                        err instanceof Error ? err.message : String(err ?? "Unknown error");
                    const attempts = payload.options?.maxRetries
                        ? payload.options.maxRetries + 1
                        : 1;

                    outcomes.push({
                        stepIndex: step.stepIndex,
                        nodeId: node.id,
                        nodeType: node.type,
                        label: node.label,
                        status: "failed",
                        attempts,
                        error: message,
                    });

                    failedNodes.push({
                        stepIndex: step.stepIndex,
                        nodeId: node.id,
                        label: node.label,
                        attempts,
                        error: message,
                    });

                    sendProgress(event, {
                        type: "step-failed",
                        stepIndex: step.stepIndex,
                        nodeId: node.id,
                        label: node.label,
                        attempts,
                        error: message,
                    });

                    if (payload.options?.stopOnNodeFailure) {
                        sendProgress(event, {
                            type: "run-finished",
                            ok: false,
                            failedCount: failedNodes.length,
                            generatedCount: Object.keys(generatedByNodeId).length,
                        });

                        return {
                            acknowledged: true,
                            ok: false,
                            groupId: payload.groupId,
                            groupName: payload.groupName,
                            generatedByNodeId,
                            outcomes,
                            failedNodes,
                            batchError: `Stopped after node "${node.label}" (${node.id}) failed: ${message}`,
                        };
                    }
                }
            }

            const ok = failedNodes.length === 0;

            sendProgress(event, {
                type: "run-finished",
                ok,
                failedCount: failedNodes.length,
                generatedCount: Object.keys(generatedByNodeId).length,
            });

            return {
                acknowledged: true,
                ok,
                groupId: payload.groupId,
                groupName: payload.groupName,
                generatedByNodeId,
                outcomes,
                failedNodes,
            };
        }
    );
}