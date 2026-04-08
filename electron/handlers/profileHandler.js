const path = require('path');
const fs = require('fs');
const { app } = require('electron');
const { v4: uuidv4 } = require('crypto');

const PROFILES_PATH = path.join(app.getPath('userData'), 'profiles.json');

function loadProfiles() {
  if (!fs.existsSync(PROFILES_PATH)) return [];
  return JSON.parse(fs.readFileSync(PROFILES_PATH, 'utf-8'));
}

function saveProfiles(profiles) {
  fs.writeFileSync(PROFILES_PATH, JSON.stringify(profiles, null, 2));
}

function getAll() {
  try {
    return { success: true, profiles: loadProfiles() };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

function save(profile) {
  try {
    const profiles = loadProfiles();
    if (profile.id) {
      const idx = profiles.findIndex((p) => p.id === profile.id);
      if (idx >= 0) profiles[idx] = profile;
      else profiles.push(profile);
    } else {
      profile.id = `profile_${Date.now()}`;
      profile.createdAt = new Date().toISOString();
      profiles.push(profile);
    }
    saveProfiles(profiles);
    return { success: true, profile };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

function deleteProfile(id) {
  try {
    const profiles = loadProfiles().filter((p) => p.id !== id);
    saveProfiles(profiles);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

module.exports = { getAll, save, delete: deleteProfile };
