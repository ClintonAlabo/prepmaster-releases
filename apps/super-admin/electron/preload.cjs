const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("prepMaster", {
  appRole: "super_admin",
  platform: process.platform,
});
