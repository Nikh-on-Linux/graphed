"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld("electronAPI", {
    setProjectTitle: (projectName) => {
        electron_1.ipcRenderer.send("project:set-title", projectName);
    },
    executePayload: (payload) => electron_1.ipcRenderer.invoke("graphed:execute-payload", payload),
    // New method to delegate file writing to the main process
    writeMetadata: (fileName, content) => electron_1.ipcRenderer.invoke("graphed:write-metadata", fileName, content),
    // 2. Progress & Status (main -> renderer push)
    onProgressStatus: (listener) => {
        const handler = (_ipcEvent, data) => {
            listener(data);
        };
        electron_1.ipcRenderer.on("graphed:progress-status", handler);
        return () => {
            electron_1.ipcRenderer.removeListener("graphed:progress-status", handler);
        };
    },
});
