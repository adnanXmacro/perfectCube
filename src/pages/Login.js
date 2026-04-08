import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await window.electronAPI?.login();
      if (res?.success) {
        onLogin(res.profile);
      } else {
        setError(res?.error || 'Login failed. Please try again.');
      }
    } catch (e) {
      setError('Something went wrong. Make sure you have a valid Minecraft Java account.');
    }
    setLoading(false);
  };

  return (
    <div style={{
      width: '100vw', height: '100vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `
          linear-gradient(rgba(224,48,48,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(224,48,48,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
      }} />

      {/* Glow orb */}
      <div style={{
        position: 'absolute',
        width: '300px', height: '300px',
        background: 'radial-gradient(circle, rgba(224,48,48,0.15) 0%, transparent 70%)',
        borderRadius: '50%',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        position: 'relative', zIndex: 1,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '32px',
        animation: 'fadeIn 0.5s ease',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: '3.5rem', marginBottom: '8px',
            filter: 'drop-shadow(0 0 20px rgba(224,48,48,0.5))',
          }}>⬛</div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2.8rem',
            fontWeight: '700',
            letterSpacing: '0.15em',
            color: 'var(--text)',
          }}>
            PERFECT<span style={{ color: 'var(--red)' }}>CUBE</span>
          </h1>
          <p style={{
            fontSize: '0.7rem',
            color: 'var(--text-dim)',
            letterSpacing: '0.25em',
            marginTop: '4px',
          }}>
            BY PROJECTADNAN
          </p>
        </div>

        {/* Login card */}
        <div style={{
          background: 'var(--bg-2)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '32px 40px',
          width: '340px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          boxShadow: '0 0 40px rgba(0,0,0,0.5)',
        }}>
          <div>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.3rem',
              fontWeight: '600',
              letterSpacing: '0.05em',
              marginBottom: '4px',
            }}>Sign In</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', lineHeight: 1.5 }}>
              Sign in with your Microsoft account linked to Minecraft Java Edition.
            </p>
          </div>

          {error && (
            <div style={{
              background: 'rgba(224,48,48,0.1)',
              border: '1px solid var(--border-red)',
              borderRadius: '6px',
              padding: '10px 12px',
              fontSize: '0.8rem',
              color: '#ff8080',
            }}>
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              background: loading ? 'var(--bg-4)' : 'var(--red)',
              color: 'white',
              padding: '13px',
              borderRadius: '8px',
              fontFamily: 'var(--font-display)',
              fontSize: '1rem',
              fontWeight: '600',
              letterSpacing: '0.1em',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: loading ? 'none' : '0 0 20px rgba(224,48,48,0.3)',
            }}
            onMouseEnter={(e) => { if (!loading) e.target.style.background = 'var(--red-bright)'; }}
            onMouseLeave={(e) => { if (!loading) e.target.style.background = 'var(--red)'; }}
          >
            {loading ? (
              <>
                <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
                Connecting...
              </>
            ) : (
              <>🪟 Sign in with Microsoft</>
            )}
          </button>

          <p style={{ fontSize: '0.7rem', color: 'var(--text-dimmer)', textAlign: 'center', lineHeight: 1.6 }}>
            Requires a paid Minecraft Java Edition account.
            <br />PerfectCube is free & open source.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
