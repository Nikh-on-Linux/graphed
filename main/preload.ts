import { contextBridge, ipcRenderer } from "electron"

contextBridge.exposeInMainWorld("electronAPI", {
  setProjectTitle: (projectName: string) => {
    ipcRenderer.send("project:set-title", projectName)
  },
  
  executePayload: (payload: unknown) =>
    ipcRenderer.invoke("graphed:execute-payload", payload),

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