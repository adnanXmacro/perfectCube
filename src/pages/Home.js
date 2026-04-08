import React, { useState, useEffect } from 'react';

const ipc = window.electronAPI;

export default function Home({ user }) {
  const [launching, setLaunching] = useState(false);
  const [progress, setProgress] = useState(null);
  const [logs, setLogs] = useState([]);
  const [hardware, setHardware] = useState(null);
  const [settings, setSettings] = useState({ ram: 2048, version: '1.21' });

  useEffect(() => {
    async function loadHardware() {
      const res = await ipc?.getHardware();
      if (res?.success) {
        setHardware(res.hardware);
        setSettings((s) => ({ ...s, ram: res.hardware.ram.recommended }));
      }
    }
    loadHardware();

    // Load settings from localStorage
    const saved = localStorage.getItem('pc_settings');
    if (saved) setSettings(JSON.parse(saved));
  }, []);

  useEffect(() => {
    ipc?.on('launch-progress', (data) => {
      setProgress(data);
      if (data.type === 'data') {
        setLogs((l) => [...l.slice(-50), data.message]);
      }
    });
    return () => ipc?.off('launch-progress');
  }, []);

  const handleLaunch = async () => {
    setLaunching(true);
    setLogs([]);
    setProgress({ type: 'progress', percent: 0, task: 'Initializing...' });

    const res = await ipc?.launchGame({
      profile: user,
      ram: settings.ram,
      version: settings.version,
      useFabric: true,
    });

    if (!res?.success) {
      setProgress({ type: 'error', message: res?.error || 'Failed to launch.' });
    } else {
      setProgress(null);
    }
    setLaunching(false);
  };

  return (
    <div style={{ padding: '32px', height: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.8rem',
          fontWeight: '700',
          letterSpacing: '0.05em',
          color: 'var(--text)',
        }}>
          Welcome back, <span style={{ color: 'var(--red)' }}>{user?.username}</span>
        </h1>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginTop: '4px' }}>
          Minecraft Java Edition · Fabric · {settings.version}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px', flex: 1 }}>
        {/* Launch area */}
        <div style={{
          background: 'var(--bg-2)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}>
          {/* Big launch button */}
          <button
            onClick={handleLaunch}
            disabled={launching}
            style={{
              background: launching
                ? 'var(--bg-3)'
                : 'linear-gradient(135deg, var(--red-dim), var(--red))',
              color: 'white',
              padding: '20px',
              borderRadius: '10px',
              fontFamily: 'var(--font-display)',
              fontSize: '1.4rem',
              fontWeight: '700',
              letterSpacing: '0.2em',
              boxShadow: launching ? 'none' : '0 0 30px var(--red-glow)',
              animation: launching ? 'none' : 'pulse-red 2s infinite',
              transition: 'all 0.2s',
            }}
          >
            {launching ? '⟳  LAUNCHING...' : '▶  LAUNCH GAME'}
          </button>

          {/* Progress bar */}
          {progress && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '6px',
                fontSize: '0.8rem',
                color: 'var(--text-dim)',
              }}>
                <span>{progress.task || 'Loading...'}</span>
                <span style={{ color: 'var(--red)', fontFamily: 'var(--font-mono)' }}>
                  {progress.percent ?? 0}%
                </span>
              </div>
              <div style={{
                height: '4px',
                background: 'var(--bg-4)',
                borderRadius: '2px',
                overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%',
                  width: `${progress.percent ?? 0}%`,
                  background: 'var(--red)',
                  borderRadius: '2px',
                  transition: 'width 0.3s ease',
                  boxShadow: '0 0 8px var(--red-glow)',
                }} />
              </div>
            </div>
          )}

          {/* Log output */}
          {logs.length > 0 && (
            <div style={{
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '12px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              color: 'var(--text-dim)',
              height: '120px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}>
              {logs.map((log, i) => (
                <div key={i} style={{ color: log.includes('ERROR') ? '#ff6060' : 'var(--text-dim)' }}>
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Side info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Quick stats */}
          <div style={{
            background: 'var(--bg-2)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '20px',
          }}>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.75rem',
              letterSpacing: '0.15em',
              color: 'var(--text-dim)',
              marginBottom: '14px',
            }}>SYSTEM</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Stat label="RAM Allocated" value={`${settings.ram} MB`} />
              <Stat label="GPU" value={hardware?.gpu?.model?.split(' ').slice(0, 3).join(' ') || '—'} />
              <Stat label="GPU Tier" value={hardware?.gpu?.tier?.toUpperCase() || '—'} highlight />
              <Stat label="Version" value={settings.version} />
            </div>
          </div>

          {/* Quick RAM adjuster */}
          <div style={{
            background: 'var(--bg-2)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '20px',
          }}>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.75rem',
              letterSpacing: '0.15em',
              color: 'var(--text-dim)',
              marginBottom: '14px',
            }}>QUICK RAM</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[1024, 2048, 3072, 4096].map((v) => (
                <button
                  key={v}
                  onClick={() => setSettings((s) => ({ ...s, ram: v }))}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '6px',
                    background: settings.ram === v ? 'rgba(224,48,48,0.15)' : 'var(--bg-3)',
                    color: settings.ram === v ? 'var(--red)' : 'var(--text-dim)',
                    border: settings.ram === v ? '1px solid var(--border-red)' : '1px solid transparent',
                    fontSize: '0.8rem',
                    fontFamily: 'var(--font-mono)',
                    transition: 'all 0.15s',
                  }}
                >
                  {v >= 1024 ? `${v / 1024}GB` : `${v}MB`}
                  {v === hardware?.ram?.recommended && (
                    <span style={{ marginLeft: '6px', fontSize: '0.65rem', color: 'var(--text-dimmer)' }}>
                      rec.
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, highlight }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{label}</span>
      <span style={{
        fontSize: '0.8rem',
        fontFamily: 'var(--font-mono)',
        color: highlight ? 'var(--red)' : 'var(--text)',
      }}>
        {value}
      </span>
    </div>
  );
}
