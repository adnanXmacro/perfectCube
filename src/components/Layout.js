import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import styled from './Layout.module.css';

const ipc = window.electronAPI;

export default function Layout({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await ipc?.logout();
    onLogout();
    navigate('/login');
  };

  return (
    <div className="layout">
      {/* Custom titlebar */}
      <div className="titlebar" onDoubleClick={() => ipc?.maximize()}>
        <div className="titlebar-drag" />
        <div className="titlebar-brand">
          <span className="brand-cube">⬛</span>
          <span className="brand-name">PerfectCube</span>
          <span className="brand-by">by projectAdnan</span>
        </div>
        <div className="titlebar-controls">
          <button className="tb-btn minimize" onClick={() => ipc?.minimize()}>─</button>
          <button className="tb-btn maximize" onClick={() => ipc?.maximize()}>⬜</button>
          <button className="tb-btn close" onClick={() => ipc?.close()}>✕</button>
        </div>
      </div>

      <div className="app-body">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-user">
            <img
              src={user?.avatar || `https://crafatar.com/avatars/default?size=48`}
              alt={user?.username}
              className="user-avatar"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div className="user-info">
              <div className="user-name">{user?.username || 'Player'}</div>
              <div className="user-tag">Java Edition</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">🏠</span>
              <span>Home</span>
            </NavLink>
            <NavLink to="/mods" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">🧩</span>
              <span>Mods</span>
            </NavLink>
            <NavLink to="/profiles" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">👤</span>
              <span>Profiles</span>
            </NavLink>
            <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">⚙️</span>
              <span>Settings</span>
            </NavLink>
          </nav>

          <button className="logout-btn" onClick={handleLogout}>
            <span>⏻</span> Logout
          </button>
        </aside>

        {/* Main content */}
        <main className="main-content">
          <Outlet />
        </main>
      </div>

      <style>{`
        .layout {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background: var(--bg);
        }

        .titlebar {
          height: 38px;
          background: var(--bg-2);
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 12px;
          flex-shrink: 0;
          -webkit-app-region: drag;
        }

        .titlebar-drag { flex: 1; }

        .titlebar-brand {
          display: flex;
          align-items: center;
          gap: 6px;
          -webkit-app-region: no-drag;
        }

        .brand-cube { font-size: 14px; }

        .brand-name {
          font-family: var(--font-display);
          font-size: 1rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: var(--red);
        }

        .brand-by {
          font-size: 0.65rem;
          color: var(--text-dim);
          letter-spacing: 0.05em;
        }

        .titlebar-controls {
          display: flex;
          gap: 4px;
          -webkit-app-region: no-drag;
        }

        .tb-btn {
          width: 28px;
          height: 22px;
          background: transparent;
          color: var(--text-dim);
          border-radius: 4px;
          font-size: 11px;
          transition: all 0.15s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tb-btn:hover { background: var(--bg-4); color: var(--text); }
        .tb-btn.close:hover { background: var(--red); color: white; }

        .app-body {
          display: flex;
          flex: 1;
          overflow: hidden;
        }

        .sidebar {
          width: 200px;
          background: var(--bg-2);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          padding: 16px 0;
          flex-shrink: 0;
        }

        .sidebar-user {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 16px 16px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 12px;
        }

        .user-avatar {
          width: 36px;
          height: 36px;
          border-radius: 4px;
          border: 1px solid var(--border-red);
        }

        .user-name {
          font-family: var(--font-display);
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text);
        }

        .user-tag {
          font-size: 0.65rem;
          color: var(--red);
          letter-spacing: 0.05em;
        }

        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 0 8px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 12px;
          border-radius: 6px;
          color: var(--text-dim);
          text-decoration: none;
          font-size: 0.875rem;
          font-weight: 500;
          transition: all 0.15s;
        }

        .nav-item:hover {
          background: var(--bg-3);
          color: var(--text);
        }

        .nav-item.active {
          background: rgba(224, 48, 48, 0.12);
          color: var(--red-bright);
          border-left: 2px solid var(--red);
        }

        .nav-icon { font-size: 1rem; }

        .logout-btn {
          margin: 8px;
          padding: 9px 12px;
          background: transparent;
          color: var(--text-dimmer);
          border-radius: 6px;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
        }

        .logout-btn:hover {
          background: rgba(224, 48, 48, 0.1);
          color: var(--red);
        }

        .main-content {
          flex: 1;
          overflow-y: auto;
          background: var(--bg);
        }
      `}</style>
    </div>
  );
}
