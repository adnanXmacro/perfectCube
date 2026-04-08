import React, { useState, useEffect } from 'react';

const ipc = window.electronAPI;

const CATEGORY_LABELS = {
  fps: { label: 'FPS & Performance', icon: '⚡', desc: 'Boost your frame rate and reduce lag' },
  visual: { label: 'Visual & Shaders', icon: '✨', desc: 'Enhance graphics and lighting' },
  qol: { label: 'Quality of Life', icon: '🛠️', desc: 'Improve your gameplay experience' },
};

export default function Mods() {
  const [step, setStep] = useState('loading'); // loading | suggest | installing | done
  const [hardware, setHardware] = useState(null);
  const [suggestions, setSuggestions] = useState({});
  const [selected, setSelected] = useState({});
  const [currentCategory, setCurrentCategory] = useState('fps');
  const [installLog, setInstallLog] = useState([]);
  const [installed, setInstalled] = useState([]);

  useEffect(() => {
    async function load() {
      const [hwRes, installedRes] = await Promise.all([
        ipc?.getHardware(),
        ipc?.getInstalledMods(),
      ]);

      const hw = hwRes?.hardware;
      setHardware(hw);
      setInstalled(installedRes?.installed || []);

      const sugRes = await ipc?.getModSuggestions(hw);
      if (sugRes?.success) {
        setSuggestions(sugRes.suggestions);
        // Pre-select required mods
        const preselect = {};
        Object.values(sugRes.suggestions).flat().forEach((m) => {
          if (m.required) preselect[m.id] = true;
        });
        setSelected(preselect);
      }
      setStep('suggest');
    }
    load();

    ipc?.on('install-progress', (data) => {
      setInstallLog((l) => [...l, data]);
    });
    return () => ipc?.off('install-progress');
  }, []);

  const toggleMod = (id) => {
    setSelected((s) => ({ ...s, [id]: !s[id] }));
  };

  const handleInstall = async () => {
    const categories = ['fps', 'visual', 'qol'];
    const toInstall = categories
      .flatMap((cat) => (suggestions[cat] || []))
      .filter((m) => selected[m.id] && !installed.includes(m.id));

    if (toInstall.length === 0) {
      setStep('done');
      return;
    }

    setStep('installing');
    await ipc?.installMods(toInstall);
    const newInstalled = await ipc?.getInstalledMods();
    setInstalled(newInstalled?.installed || []);
    setStep('done');
  };

  if (step === 'loading') {
    return (
      <PageWrapper>
        <div style={{ color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
          Detecting hardware...
        </div>
      </PageWrapper>
    );
  }

  if (step === 'installing') {
    return (
      <PageWrapper>
        <h1 style={titleStyle}>Installing Mods</h1>
        <div style={{
          background: 'var(--bg-2)', border: '1px solid var(--border)',
          borderRadius: '10px', padding: '20px', maxWidth: '600px',
        }}>
          {installLog.map((entry, i) => (
            <div key={i} style={{
              display: 'flex', gap: '10px', alignItems: 'center',
              padding: '8px 0', borderBottom: i < installLog.length - 1 ? '1px solid var(--border)' : 'none',
              fontSize: '0.85rem',
            }}>
              <span style={{ fontSize: '1rem' }}>
                {entry.status === 'done' ? '✅' : entry.status === 'error' ? '❌' : '⟳'}
              </span>
              <span style={{ color: 'var(--text)' }}>{entry.mod}</span>
              <span style={{ color: 'var(--text-dim)', marginLeft: 'auto', fontSize: '0.75rem' }}>
                {entry.status}
              </span>
            </div>
          ))}
        </div>
      </PageWrapper>
    );
  }

  if (step === 'done') {
    return (
      <PageWrapper>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--text)', marginBottom: '8px' }}>
            Mods Ready
          </h2>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem', marginBottom: '24px' }}>
            {installed.length} mod{installed.length !== 1 ? 's' : ''} installed. Launch the game to apply them.
          </p>
          <button
            onClick={() => setStep('suggest')}
            style={{
              background: 'var(--bg-3)', color: 'var(--text)',
              padding: '10px 20px', borderRadius: '8px', fontSize: '0.875rem',
            }}
          >
            ← Back to Mods
          </button>
        </div>
      </PageWrapper>
    );
  }

  const categories = ['fps', 'visual', 'qol'];
  const currentMods = suggestions[currentCategory] || [];

  return (
    <PageWrapper>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={titleStyle}>Mod Manager</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginTop: '4px' }}>
            GPU detected: <span style={{ color: 'var(--red)' }}>{hardware?.gpu?.model || 'Unknown'}</span>
            {' · '}Tier: <span style={{ color: 'var(--red)' }}>{hardware?.gpu?.tier?.toUpperCase()}</span>
          </p>
        </div>
        <button
          onClick={handleInstall}
          style={{
            background: 'var(--red)',
            color: 'white',
            padding: '10px 22px',
            borderRadius: '8px',
            fontFamily: 'var(--font-display)',
            fontSize: '0.95rem',
            fontWeight: '600',
            letterSpacing: '0.05em',
            boxShadow: '0 0 16px var(--red-glow)',
          }}
        >
          Install Selected ({Object.values(selected).filter(Boolean).length})
        </button>
      </div>

      {/* Category tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCurrentCategory(cat)}
            style={{
              padding: '8px 18px',
              borderRadius: '20px',
              background: currentCategory === cat ? 'rgba(224,48,48,0.15)' : 'var(--bg-2)',
              color: currentCategory === cat ? 'var(--red-bright)' : 'var(--text-dim)',
              border: currentCategory === cat ? '1px solid var(--border-red)' : '1px solid var(--border)',
              fontSize: '0.85rem',
              fontWeight: '500',
              transition: 'all 0.15s',
            }}
          >
            {CATEGORY_LABELS[cat].icon} {CATEGORY_LABELS[cat].label}
          </button>
        ))}
      </div>

      <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '16px' }}>
        {CATEGORY_LABELS[currentCategory].desc}
      </p>

      {/* Mod list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {currentMods.length === 0 && (
          <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem', padding: '20px 0' }}>
            No mods available for your hardware tier in this category.
          </div>
        )}
        {currentMods.map((mod) => {
          const isInstalled = installed.includes(mod.id);
          const isSelected = selected[mod.id];
          return (
            <div
              key={mod.id}
              style={{
                background: 'var(--bg-2)',
                border: isSelected ? '1px solid var(--border-red)' : '1px solid var(--border)',
                borderRadius: '10px',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                transition: 'all 0.15s',
                opacity: isInstalled ? 0.6 : 1,
              }}
            >
              <button
                onClick={() => !isInstalled && !mod.required && toggleMod(mod.id)}
                style={{
                  width: '22px', height: '22px',
                  borderRadius: '4px',
                  background: isSelected ? 'var(--red)' : 'var(--bg-4)',
                  border: isSelected ? '1px solid var(--red)' : '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', color: 'white',
                  flexShrink: 0, cursor: mod.required || isInstalled ? 'default' : 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {isSelected ? '✓' : ''}
              </button>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                  <span style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text)' }}>
                    {mod.name}
                  </span>
                  {mod.required && (
                    <span style={{
                      fontSize: '0.6rem', background: 'rgba(224,48,48,0.15)',
                      color: 'var(--red)', padding: '2px 6px', borderRadius: '4px',
                      letterSpacing: '0.05em',
                    }}>RECOMMENDED</span>
                  )}
                  {isInstalled && (
                    <span style={{
                      fontSize: '0.6rem', background: 'rgba(46,204,113,0.15)',
                      color: 'var(--success)', padding: '2px 6px', borderRadius: '4px',
                    }}>INSTALLED</span>
                  )}
                </div>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>{mod.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </PageWrapper>
  );
}

function PageWrapper({ children }) {
  return (
    <div style={{ padding: '32px', minHeight: '100%', animation: 'fadeIn 0.3s ease' }}>
      {children}
    </div>
  );
}

const titleStyle = {
  fontFamily: 'var(--font-display)',
  fontSize: '1.8rem',
  fontWeight: '700',
  letterSpacing: '0.05em',
  color: 'var(--text)',
};
