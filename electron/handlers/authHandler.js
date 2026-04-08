const { Auth } = require('msmc');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

const TOKEN_PATH = path.join(app.getPath('userData'), 'auth_token.json');

let cachedProfile = null;

async function login() {
  try {
    const authManager = new Auth('select_account');
    const xboxManager = await authManager.launch('electron');
    const token = await xboxManager.getMinecraft();

    const profile = {
      username: token.profile.name,
      uuid: token.profile.id,
      accessToken: token.mcToken,
      refreshToken: xboxManager.msToken.refresh_token,
      avatar: `https://crafatar.com/avatars/${token.profile.id}?size=64&overlay`,
    };

    fs.writeFileSync(TOKEN_PATH, JSON.stringify(profile, null, 2));
    cachedProfile = profile;
    return { success: true, profile };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function logout() {
  try {
    if (fs.existsSync(TOKEN_PATH)) fs.unlinkSync(TOKEN_PATH);
    cachedProfile = null;
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function getProfile() {
  try {
    if (cachedProfile) return { success: true, profile: cachedProfile };
    if (fs.existsSync(TOKEN_PATH)) {
      const data = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf-8'));
      cachedProfile = data;
      return { success: true, profile: data };
    }
    return { success: false, profile: null };
  } catch (err) {
    return { success: false, profile: null };
  }
}

module.exports = { login, logout, getProfile };
