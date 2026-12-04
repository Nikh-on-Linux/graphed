import { contextBridge, ipcRenderer } from "electron"

contextBridge.exposeInMainWorld("electronAPI", {
  setProjectTitle: (projectName: string) => {
    ipcRenderer.send("project:set-title", projectName)
  },
  
  executePayload: (payload: unknown) =>
    ipcRenderer.invoke("graphed:execute-payload", payload),
  // New method to delegate file writing to the main process
  writeMetadata: (fileName: string, content: string) =>
    ipcRenderer.invoke("graphed:write-metadata", fileName, content),

  // 2. Progress & Status (main -> renderer push)
  onProgressStatus: (listener: (event: unknown) => void) => {
    const handler = (_ipcEvent: Electron.IpcRendererEvent, data: unknown) => {
      listener(data);
    };
    ipcRenderer.on("graphed:progress-status", handler);
    return () => {
      ipcRenderer.removeListener("graphed:progress-status", handler);
    };
  },
})