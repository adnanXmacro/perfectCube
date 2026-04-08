const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),

  // Auth
  login: () => ipcRenderer.invoke('auth-login'),
  logout: () => ipcRenderer.invoke('auth-logout'),
  getProfile: () => ipcRenderer.invoke('auth-get-profile'),

  // Launch
  launchGame: (opts) => ipcRenderer.invoke('launch-game', opts),

  // Hardware
  getHardware: () => ipcRenderer.invoke('get-hardware'),

  // Mods
  getModSuggestions: (hw) => ipcRenderer.invoke('get-mod-suggestions', hw),
  installMods: (mods) => ipcRenderer.invoke('install-mods', mods),
  getInstalledMods: () => ipcRenderer.invoke('get-installed-mods'),

  // Profiles
  getProfiles: () => ipcRenderer.invoke('get-profiles'),
  saveProfile: (profile) => ipcRenderer.invoke('save-profile', profile),
  deleteProfile: (id) => ipcRenderer.invoke('delete-profile', id),

  // Events from main → renderer
  on: (channel, cb) => {
    const allowed = ['launch-progress', 'launch-log', 'install-progress'];
    if (allowed.includes(channel)) {
      ipcRenderer.on(channel, (_, data) => cb(data));
    }
  },
  off: (channel) => ipcRenderer.removeAllListeners(channel),
});
