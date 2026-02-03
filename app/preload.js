const { contextBridge } = require("electron");

// Expose minimal API to renderer if needed
contextBridge.exposeInMainWorld("whitehat", {
  version: "1.0.0",
  platform: process.platform,
});
