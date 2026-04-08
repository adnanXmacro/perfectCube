import React, { useState, useEffect } from 'react';

const ipc = window.electronAPI;

export default function Profiles({ user }) {
  const [profiles, setProfiles] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', version: '1.21', ram: 2048, notes: '' });

  useEffect(() => {
    loadProfiles();
  }, []);

  async function loadProfiles() {
    const res = await ipc?.getProfiles();
    if (res?.success) setProfiles(res.profiles);
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    await ipc?.saveProfile({ ...form, minecraftUser: user.username });
    setForm({ name: '', version: '1.21', ram: 2048, notes: '' });
    setShowCreate(false);
    loadProfiles();
  }

  async function handleDelete(id) {
    await ipc?.deleteProfile(id);
    loadProfiles();
  }

  return (
    <div style={{ padding: '32px', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={titleStyle}>Profiles</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginTop: '4px' }}>
            Local profiles for <span style={{ color: 'var(--red)' }}>{user?.username}</span>
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          style={{
            background: 'var(--red)', color: 'white',
            padding: '10px 20px', borderRadius: '8px',
            fontFamily: 'var(--font-display)', fontSize: '0.95rem',
            fontWeight: '600', letterSpacing: '0.05em',
          }}
        >
          + New Profile
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <div style={{
          background: 'var(--bg-2)', border: '1px solid var(--border-red)',
          borderRadius: '12px', padding: '24px', marginBottom: '20px',
          animation: 'fadeIn 0.2s ease',
        }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: '16px', color: 'var(--text)' }}>
            New Profile
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Profile Name">
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Vanilla, Modded, Shaders"
                style={inputStyle}
              />
            </FormField>
            <FormField label="Version">
              <select
                value={form.version}
                onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))}
                style={inputStyle}
              >
                <option value="1.21">1.21 (Latest)</option>
                <option value="1.20.4">1.20.4</option>
                <option value="1.20.1">1.20.1</option>
              </select>
            </FormField>
            <FormField label="RAM (MB)">
              <select
                value={form.ram}
                onChange={(e) => setForm((f) => ({ ...f, ram: Number(e.target.value) }))}
                style={inputStyle}
              >
                <option value={1024}>1024 MB (1GB)</option>
                <option value={2048}>2048 MB (2GB)</option>
                <option value={3072}>3072 MB (3GB)</option>
                <option value={4096}>4096 MB (4GB)</option>
              </select>
            </FormField>
            <FormField label="Notes (optional)">
              <input
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Any notes..."
                style={inputStyle}
              />
            </FormField>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button
              onClick={handleSave}
              style={{
                background: 'var(--red)', color: 'white',
                padding: '9px 20px', borderRadius: '8px',
                fontSize: '0.875rem', fontWeight: '600',
              }}
            >
              Save Profile
            </button>
            <button
              onClick={() => setShowCreate(false)}
              style={{
                background: 'var(--bg-3)', color: 'var(--text-dim)',
                padding: '9px 20px', borderRadius: '8px', fontSize: '0.875rem',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Profile list */}
      {profiles.length === 0 && !showCreate && (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          color: 'var(--text-dim)', fontSize: '0.9rem',
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>👤</div>
          No profiles yet. Create one to get started!
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
        {profiles.map((profile) => (
          <div key={profile.id} style={{
            background: 'var(--bg-2)', border: '1px solid var(--border)',
            borderRadius: '12px', padding: '20px',
            transition: 'border-color 0.15s',
          }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-red)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <div style={{
                  fontFamily: 'var(--font-display)', fontSize: '1.05rem',
                  fontWeight: '600', color: 'var(--text)', marginBottom: '3px',
                }}>
                  {profile.name}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                  {profile.minecraftUser}
                </div>
              </div>
              <button
                onClick={() => handleDelete(profile.id)}
                style={{
                  background: 'transparent', color: 'var(--text-dimmer)',
                  fontSize: '0.75rem', padding: '4px 8px', borderRadius: '4px',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => { e.target.style.color = 'var(--red)'; }}
                onMouseLeave={(e) => { e.target.style.color = 'var(--text-dimmer)'; }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Tag label={`v${profile.version}`} />
              <Tag label={`${profile.ram / 1024}GB RAM`} />
              {profile.notes && <Tag label={profile.notes} dim />}
            </div>

            <div style={{ marginTop: '10px', fontSize: '0.65rem', color: 'var(--text-dimmer)' }}>
              Created {new Date(profile.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: '0.75rem', color: 'var(--text-dim)', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Tag({ label, dim }) {
  return (
    <span style={{
      background: 'var(--bg-3)', color: dim ? 'var(--text-dimmer)' : 'var(--text-dim)',
      padding: '3px 8px', borderRadius: '4px', fontSize: '0.7rem',
      fontFamily: 'var(--font-mono)',
    }}>
      {label}
    </span>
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
  padding: '9px 12px', color: 'var(--text)', fontSize: '0.875rem',
};
