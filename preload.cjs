const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  invoke: (command, args) => ipcRenderer.invoke(command, args)
});
