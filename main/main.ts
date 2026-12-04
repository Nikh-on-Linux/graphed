import { app, BrowserWindow, ipcMain} from 'electron';
import { registerGenerationIpc } from './ipc/generation.ipc';
import { executeGenerationStep } from './interface/step.executor.interface';
import path from 'path';

const isDev = process.env.NODE_ENV !== 'production';

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        autoHideMenuBar:true,
        title:"Graphed",
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    if (isDev) {
        win.loadURL('http://localhost:3000/');
    } else {
        win.loadFile(path.join(__dirname, '../../renderer/out/index.html'));
    }
}

 app.whenReady().then(createWindow).then(()=>{
     registerGenerationIpc(executeGenerationStep)
     // Handle metadata write requests from renderer
     ipcMain.handle("graphed:write-metadata", async (_event, fileName: string, content: string) => {
       try {
         const fs = await import('fs');
         const path = await import('path');
         const projectRoot = process.cwd();
         const filePath = path.join(projectRoot, fileName);
         await fs.promises.writeFile(filePath, content, { encoding: 'utf-8' });
         return { success: true, path: filePath };
       } catch (err) {
         console.error("Error writing metadata", err);
         return { success: false, error: err?.message || err };
       }
     });
 })

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

ipcMain.on("project:set-title", (event, projectName: string) => {
  const window = BrowserWindow.fromWebContents(event.sender)

  if (!window) return

  window.setTitle(`${projectName} - graphed`)
})