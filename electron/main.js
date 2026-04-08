const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 700,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    transparent: false,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '../public/icon.png'),
    titleBarStyle: 'hidden',
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../build/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// Window controls
ipcMain.on('window-minimize', () => mainWindow.minimize());
ipcMain.on('window-maximize', () => {
  mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
});
ipcMain.on('window-close', () => mainWindow.close());

// Auth
const authHandler = require('./handlers/authHandler');
ipcMain.handle('auth-login', () => authHandler.login());
ipcMain.handle('auth-logout', () => authHandler.logout());
ipcMain.handle('auth-get-profile', () => authHandler.getProfile());

// Launch
const launchHandler = require('./handlers/launchHandler');
ipcMain.handle('launch-game', (_, opts) => launchHandler.launch(opts, mainWindow));

// Hardware
const hardwareHandler = require('./handlers/hardwareHandler');
ipcMain.handle('get-hardware', () => hardwareHandler.getInfo());

// Mods
const modHandler = require('./handlers/modHandler');
ipcMain.handle('get-mod-suggestions', (_, hw) => modHandler.getSuggestions(hw));
ipcMain.handle('install-mods', (_, mods) => modHandler.installMods(mods, mainWindow));
ipcMain.handle('get-installed-mods', () => modHandler.getInstalled());

// Profiles
const profileHandler = require('./handlers/profileHandler');
ipcMain.handle('get-profiles', () => profileHandler.getAll());
ipcMain.handle('save-profile', (_, profile) => profileHandler.save(profile));
ipcMain.handle('delete-profile', (_, id) => profileHandler.delete(id));
