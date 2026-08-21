import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import si from 'systeminformation';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 360,
    height: 620,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
  });

  mainWindow.loadFile('src/index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers
ipcMain.handle('get_system_metrics', async () => {
  try {
    const mem = await si.mem();
    const currentLoad = await si.currentLoad();
    
    return {
      cpu: currentLoad.currentLoad || 0,
      ram: (mem.active / mem.total) * 100 || 0,
      used_ram_mb: Math.round(mem.active / (1024 * 1024)),
      total_ram_mb: Math.round(mem.total / (1024 * 1024)),
    };
  } catch (error) {
    console.error("Error getting system metrics", error);
    return { cpu: 0, ram: 0, used_ram_mb: 0, total_ram_mb: 0 };
  }
});

ipcMain.handle('get_processes', async (event, args) => {
  try {
    const procs = await si.processes();
    let processList = procs.list.map(p => ({
      pid: p.pid,
      name: p.name,
      cpu: p.cpu || 0,
      memory: (p.memRss || 0) * 1024 // kb to bytes
    }));

    if (args && args.sortBy === 'cpu') {
      processList.sort((a, b) => b.cpu - a.cpu);
    } else {
      processList.sort((a, b) => b.memory - a.memory);
    }

    return processList.slice(0, (args && args.limit) || 15);
  } catch (error) {
    console.error("Error getting processes", error);
    return [];
  }
});

ipcMain.handle('kill_process', async (event, args) => {
  try {
    process.kill(args.pid, 'SIGKILL');
    return null;
  } catch (e) {
    throw new Error('Gagal mematikan proses: ' + e.message);
  }
});

ipcMain.handle('minimize_window', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('close_window', () => {
  if (mainWindow) mainWindow.close();
});
