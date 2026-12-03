"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const generation_ipc_1 = require("./ipc/generation.ipc");
const step_executor_interface_1 = require("./interface/step.executor.interface");
const path_1 = __importDefault(require("path"));
const isDev = process.env.NODE_ENV !== 'production';
function createWindow() {
    const win = new electron_1.BrowserWindow({
        width: 1200,
        height: 800,
        autoHideMenuBar: true,
        title: "Graphed",
        webPreferences: {
            preload: path_1.default.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    if (isDev) {
        win.loadURL('http://localhost:3000/');
    }
    else {
        win.loadFile(path_1.default.join(__dirname, '../../renderer/out/index.html'));
    }
}
electron_1.app.whenReady().then(createWindow).then(() => {
    (0, generation_ipc_1.registerGenerationIpc)(step_executor_interface_1.executeGenerationStep);
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        electron_1.app.quit();
});
electron_1.ipcMain.on("project:set-title", (event, projectName) => {
    const window = electron_1.BrowserWindow.fromWebContents(event.sender);
    if (!window)
        return;
    window.setTitle(`${projectName} - graphed`);
});
