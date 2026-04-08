import React, { useState, useEffect } from 'react';

export default function Settings() {
  const [settings, setSettings] = useState({
    ram: 2048,
    javaPath: '',
    closeOnLaunch: false,
    keepLogs: true,
    version: '1.21',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const s = localStorage.getItem('pc_settings');
    if (s) setSettings(JSON.parse(s));
  }, []);

  const save = () => {
    localStorage.setItem('pc_settings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const update = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  return (
    <div style={{ padding: '32px', animation: 'fadeIn 0.3s ease', maxWidth: '680px' }}>
      <h1 style={titleStyle}>Settings</h1>
      <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginTop: '4px', marginBottom: '28px' }}>
        Configure your launcher preferences
      </p>

      <Section title="GAME">
        <SettingRow label="Minecraft Version" desc="Stable release only">
          <select value={settings.version} onChange={(e) => update('version', e.target.value)} style={selectStyle}>
            <option value="1.21">1.21 (Latest Stable)</option>
            <option value="1.20.4">1.20.4</option>
            <option value="1.20.1">1.20.1</option>
          </select>
        </SettingRow>

        <SettingRow label="RAM Allocation" desc="Memory assigned to Minecraft">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
            <input
              type="range"
              min={512} max={8192} step={512}
              value={settings.ram}
              onChange={(e) => update('ram', Number(e.target.value))}
              style={{ accentColor: 'var(--red)', width: '100%' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              <span>512MB</span>
              <span style={{ color: 'var(--red)', fontFamily: 'var(--font-mono)' }}>
                {settings.ram >= 1024 ? `${settings.ram / 1024}GB` : `${settings.ram}MB`}
              </span>
              <span>8GB</span>
            </div>
          </div>
        </SettingRow>

        <SettingRow label="Java Path" desc="Leave blank to use bundled Java">
          <input
            value={settings.javaPath}
            onChange={(e) => update('javaPath', e.target.value)}
            placeholder="e.g. /usr/bin/java"
            style={inputStyle}
          />
        </SettingRow>
      </Section>

      <Section title="LAUNCHER">
        <SettingRow label="Close launcher on game launch" desc="Hides PerfectCube when Minecraft starts">
          <Toggle value={settings.closeOnLaunch} onChange={(v) => update('closeOnLaunch', v)} />
        </SettingRow>
        <SettingRow label="Keep launch logs" desc="Save game logs for debugging">
          <Toggle value={settings.keepLogs} onChange={(v) => update('keepLogs', v)} />
        </SettingRow>
      </Section>

      <Section title="ABOUT">
        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', lineHeight: 1.8 }}>
          <div>PerfectCube Launcher <span style={{ color: 'var(--red)', fontFamily: 'var(--font-mono)' }}>v1.0.0</span></div>
          <div>by projectAdnan</div>
          <div style={{ marginTop: '8px', color: 'var(--text-dimmer)' }}>
            Free & open source · MIT License
          </div>
        </div>
      </Section>

      <button
        onClick={save}
        style={{
          background: saved ? 'rgba(46,204,113,0.2)' : 'var(--red)',
          color: saved ? 'var(--success)' : 'white',
          padding: '11px 28px', borderRadius: '8px',
          fontFamily: 'var(--font-display)', fontSize: '1rem',
          fontWeight: '600', letterSpacing: '0.08em',
          transition: 'all 0.3s',
          marginTop: '8px',
          border: saved ? '1px solid var(--success)' : 'none',
        }}
      >
        {saved ? '✓ Saved!' : 'Save Settings'}
      </button>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <div style={{
        fontSize: '0.7rem', letterSpacing: '0.2em',
        color: 'var(--text-dimmer)', marginBottom: '12px',
        fontFamily: 'var(--font-mono)',
      }}>{title}</div>
      <div style={{
        background: 'var(--bg-2)', border: '1px solid var(--border)',
        borderRadius: '10px', overflow: 'hidden',
      }}>
        {children}
      </div>
    </div>
  );
}

function SettingRow({ label, desc, children }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '16px 20px', borderBottom: '1px solid var(--border)',
      gap: '20px',
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.875rem', color: 'var(--text)', marginBottom: '2px' }}>{label}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{desc}</div>
      </div>
      <div style={{ flexShrink: 0, minWidth: '180px' }}>{children}</div>
    </div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <button
      onClick={() => onChange(!value)}
      style={{
        width: '44px', height: '24px', borderRadius: '12px',
        background: value ? 'var(--red)' : 'var(--bg-4)',
        position: 'relative', transition: 'background 0.2s',
        border: '1px solid ' + (value ? 'var(--red)' : 'var(--border)'),
      }}
    >
      <div style={{
        position: 'absolute', top: '3px',
        left: value ? '22px' : '3px',
        width: '16px', height: '16px',
        background: 'white', borderRadius: '50%',
        transition: 'left 0.2s',
        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
      }} />
    </button>
  );
}

const titleStyle = {
  fontFamily: 'var(--font-display)',
  fontSize: '1.8rem', fontWeight: '700',
  letterSpacing: '0.05em', color: 'var(--text)',
};

const inputStyle = {
  width: '100%', background: 'var(--bg-3)',
  border: '1px solid var(--border)', borderRadius: '6px',
  padding: '8px 12px', color: 'var(--text)', fontSize: '0.8rem',
};

const selectStyle = {
  background: 'var(--bg-3)', border: '1px solid var(--border)',
  borderRadius: '6px', padding: '8px 12px',
  color: 'var(--text)', fontSize: '0.8rem', width: '100%',
};
