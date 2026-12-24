const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("prepMaster", {
  appRole: "admin",
  platform: process.platform,
});
