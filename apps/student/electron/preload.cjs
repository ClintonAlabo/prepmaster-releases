const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("prepMaster", {
  appRole: "student",
  platform: process.platform,
  enterKiosk: () => ipcRenderer.invoke("kiosk:enter"),
  exitKiosk: () => ipcRenderer.invoke("kiosk:exit"),
  listProcesses: () => ipcRenderer.invoke("kiosk:list-processes"),
});
