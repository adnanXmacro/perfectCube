const path = require('path');
const fs = require('fs');
const https = require('https');
const { app } = require('electron');
const { GAME_DIR } = require('./launchHandler');

// Modrinth CDN slugs for mods
const MOD_CATALOG = {
  fps: [
    {
      id: 'sodium',
      name: 'Sodium',
      description: 'Dramatically improves rendering performance',
      category: 'fps',
      minGpuTier: 'low',
      modrinthId: 'AANobbMI',
      required: true,
    },
    {
      id: 'lithium',
      name: 'Lithium',
      description: 'Optimizes game physics and AI',
      category: 'fps',
      minGpuTier: 'low',
      modrinthId: 'gvQqBUqZ',
      required: true,
    },
    {
      id: 'ferritecore',
      name: 'FerriteCore',
      description: 'Reduces memory usage significantly',
      category: 'fps',
      minGpuTier: 'low',
      modrinthId: 'uXXizFIs',
      required: false,
    },
    {
      id: 'entityculling',
      name: 'Entity Culling',
      description: "Skips rendering entities you can't see",
      category: 'fps',
      minGpuTier: 'low',
      modrinthId: 'NNAgCjsB',
      required: false,
    },
    {
      id: 'modernfix',
      name: 'ModernFix',
      description: 'Speeds up game loading and fixes memory leaks',
      category: 'fps',
      minGpuTier: 'low',
      modrinthId: 'nmDcB62a',
      required: false,
    },
  ],
  visual: [
    {
      id: 'iris',
      name: 'Iris Shaders',
      description: 'Shader support with high compatibility',
      category: 'visual',
      minGpuTier: 'mid',
      modrinthId: 'YL57xq9U',
      required: false,
    },
    {
      id: 'bobby',
      name: 'Bobby',
      description: 'Allows higher render distances',
      category: 'visual',
      minGpuTier: 'mid',
      modrinthId: 'M08ruV16',
      required: false,
    },
  ],
  qol: [
    {
      id: 'modmenu',
      name: 'Mod Menu',
      description: 'Browse and configure installed mods in-game',
      category: 'qol',
      minGpuTier: 'low',
      modrinthId: 'mOgUt4GM',
      required: false,
    },
    {
      id: 'replaymod',
      name: 'Replay Mod',
      description: 'Record and replay your gameplay',
      category: 'qol',
      minGpuTier: 'mid',
      modrinthId: 'Nv2fQJo5',
      required: false,
    },
  ],
};

const GPU_TIER_ORDER = ['low', 'integrated', 'mid', 'high', 'ultra'];

function tierMeets(gpuTier, minTier) {
  return GPU_TIER_ORDER.indexOf(gpuTier) >= GPU_TIER_ORDER.indexOf(minTier);
}

async function getSuggestions(hardware) {
  const { gpuTier } = hardware?.gpu || { gpuTier: 'low' };

  const suggestions = {
    fps: MOD_CATALOG.fps.filter((m) => tierMeets(gpuTier || 'low', m.minGpuTier)),
    visual: MOD_CATALOG.visual.filter((m) => tierMeets(gpuTier || 'low', m.minGpuTier)),
    qol: MOD_CATALOG.qol.filter((m) => tierMeets(gpuTier || 'low', m.minGpuTier)),
  };

  return { success: true, suggestions };
}

async function installMods(mods, mainWindow) {
  const modsDir = path.join(GAME_DIR, 'mods');
  if (!fs.existsSync(modsDir)) fs.mkdirSync(modsDir, { recursive: true });

  const results = [];

  for (const mod of mods) {
    try {
      mainWindow.webContents.send('install-progress', {
        mod: mod.name,
        status: 'downloading',
      });

      // Fetch latest version from Modrinth API
      const versionData = await fetchModrinthVersion(mod.modrinthId);
      if (!versionData) throw new Error('Could not fetch mod version');

      const file = versionData.files?.[0];
      if (!file) throw new Error('No file found');

      await downloadFile(file.url, path.join(modsDir, file.filename));

      mainWindow.webContents.send('install-progress', {
        mod: mod.name,
        status: 'done',
      });

      results.push({ id: mod.id, success: true });
    } catch (err) {
      results.push({ id: mod.id, success: false, error: err.message });
      mainWindow.webContents.send('install-progress', {
        mod: mod.name,
        status: 'error',
        error: err.message,
      });
    }
  }

  // Save installed mods list
  const installedPath = path.join(app.getPath('userData'), 'installed_mods.json');
  const existing = fs.existsSync(installedPath)
    ? JSON.parse(fs.readFileSync(installedPath, 'utf-8'))
    : [];
  const merged = [...existing, ...mods.filter((m, i) => results[i]?.success).map((m) => m.id)];
  fs.writeFileSync(installedPath, JSON.stringify([...new Set(merged)], null, 2));

  return { success: true, results };
}

async function getInstalled() {
  const installedPath = path.join(app.getPath('userData'), 'installed_mods.json');
  if (!fs.existsSync(installedPath)) return { success: true, installed: [] };
  const installed = JSON.parse(fs.readFileSync(installedPath, 'utf-8'));
  return { success: true, installed };
}

function fetchModrinthVersion(projectId) {
  return new Promise((resolve, reject) => {
    const url = `https://api.modrinth.com/v2/project/${projectId}/version?loaders=["fabric"]&game_versions=["1.21"]`;
    https.get(url, { headers: { 'User-Agent': 'PerfectCube/1.0.0' } }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const versions = JSON.parse(data);
          resolve(versions?.[0] || null);
        } catch {
          resolve(null);
        }
      });
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

module.exports = { getSuggestions, installMods, getInstalled };
