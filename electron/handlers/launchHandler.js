const { Client, Authenticator } = require('minecraft-launcher-core');
const path = require('path');
const { app } = require('electron');
const fs = require('fs');

const GAME_DIR = path.join(app.getPath('userData'), 'game');

async function launch(opts, mainWindow) {
  try {
    const { profile, ram, version } = opts;

    // Ensure game dir exists
    if (!fs.existsSync(GAME_DIR)) fs.mkdirSync(GAME_DIR, { recursive: true });

    const launcher = new Client();

    const launchOptions = {
      authorization: {
        access_token: profile.accessToken,
        client_token: profile.uuid,
        uuid: profile.uuid,
        name: profile.username,
        user_properties: '{}',
      },
      root: GAME_DIR,
      version: {
        number: version || 'latest',
        type: 'release',
        custom: opts.useFabric ? `fabric-loader-${version || 'latest'}` : undefined,
      },
      memory: {
        max: `${ram || 2048}M`,
        min: `${Math.floor((ram || 2048) / 2)}M`,
      },
      javaPath: opts.javaPath || 'java',
      overrides: {
        gameDirectory: opts.profileDir || GAME_DIR,
      },
      // Aikar's optimized JVM flags
      customArgs: [
        '-XX:+UseG1GC',
        '-XX:+ParallelRefProcEnabled',
        '-XX:MaxGCPauseMillis=200',
        '-XX:+UnlockExperimentalVMOptions',
        '-XX:+DisableExplicitGC',
        '-XX:+AlwaysPreTouch',
        '-XX:G1NewSizePercent=30',
        '-XX:G1MaxNewSizePercent=40',
        '-XX:G1HeapRegionSize=8M',
        '-XX:G1ReservePercent=20',
        '-XX:G1HeapWastePercent=5',
        '-XX:G1MixedGCCountTarget=4',
        '-XX:InitiatingHeapOccupancyPercent=15',
        '-XX:G1MixedGCLiveThresholdPercent=90',
        '-XX:G1RSetUpdatingPauseTimePercent=5',
        '-XX:SurvivorRatio=32',
        '-XX:+PerfDisableSharedMem',
        '-XX:MaxTenuringThreshold=1',
      ],
    };

    launcher.on('debug', (e) => {
      mainWindow.webContents.send('launch-log', e);
    });

    launcher.on('data', (e) => {
      mainWindow.webContents.send('launch-progress', { type: 'data', message: e });
    });

    launcher.on('progress', (e) => {
      mainWindow.webContents.send('launch-progress', {
        type: 'progress',
        task: e.task,
        total: e.total,
        current: e.current,
        percent: Math.floor((e.current / e.total) * 100),
      });
    });

    await launcher.launch(launchOptions);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

module.exports = { launch, GAME_DIR };
