import { app, BrowserWindow, ipcMain } from "electron";
import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === "development";

// BR-K1: Student app is single-instance at all times.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

let mainWindow: BrowserWindow | null = null;

function enterKioskMode() {
  if (!mainWindow) return;
  mainWindow.setMenuBarVisibility(false);
  mainWindow.setFullScreen(true);
  mainWindow.setAlwaysOnTop(true, "screen-saver");
  mainWindow.setKiosk(true);
}

function exitKioskMode() {
  if (!mainWindow) return;
  mainWindow.setKiosk(false);
  mainWindow.setAlwaysOnTop(false);
  mainWindow.setFullScreen(false);
}

function listProcesses(): Promise<string[]> {
  return new Promise((resolve, reject) => {
    if (process.platform === "win32") {
      execFile("tasklist", ["/FO", "CSV", "/NH"], { windowsHide: true }, (error, stdout) => {
        if (error) {
          reject(error);
          return;
        }
        const names = stdout
          .split(/\r?\n/) 
          .map((line) => line.match(/^"([^"]+)"/)?.[1])
          .filter((name): name is string => Boolean(name))
          .map((name) => name.toLowerCase().replace(/\.exe$/i, ""));
        resolve(names);
      });
      return;
    }

    execFile("ps", ["-eo", "comm="], (error, stdout) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(stdout
        .split(/\r?\n/) 
        .map((name) => name.trim().toLowerCase())
        .filter(Boolean));
    });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    title: "PrepMaster Student",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: isDev,
    },
  });

  if (isDev) {
    void mainWindow.loadURL("http://localhost:5173");
  } else {
    mainWindow.setMenuBarVisibility(false);
    void mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  mainWindow.webContents.on("context-menu", (event) => event.preventDefault());
  mainWindow.webContents.on("before-input-event", (event, input) => {
    const blocked = input.key === "F5" || input.key === "F11" || input.key === "Escape"
      || (input.control && (input.key.toLowerCase() === "r" || input.key.toLowerCase() === "w"))
      || (input.alt && input.key.toLowerCase() === "f4");
    if (blocked) event.preventDefault();
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    const startUrl = mainWindow?.webContents.getURL();
    if (!startUrl || !url.startsWith(isDev ? "http://localhost:5173" : "file://")) {
      event.preventDefault();
    }
  });
}

app.on("second-instance", () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

ipcMain.handle("kiosk:enter", () => {
  enterKioskMode();
  return true;
});

ipcMain.handle("kiosk:exit", () => {
  exitKioskMode();
  return true;
});

ipcMain.handle("kiosk:list-processes", async () => listProcesses());

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  app.quit();
});
