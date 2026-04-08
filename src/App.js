import React, { useState, useEffect } from 'react';
import { MemoryRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import Mods from './pages/Mods';
import Profiles from './pages/Profiles';
import Settings from './pages/Settings';
import Layout from './components/Layout';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      if (window.electronAPI) {
        const res = await window.electronAPI.getProfile();
        if (res?.success && res?.profile) setUser(res.profile);
      }
      setLoading(false);
    }
    checkAuth();
  }, []);

  if (loading) return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', background: '#0a0a0a',
      fontFamily: 'Rajdhani, sans-serif', color: '#e03030',
      fontSize: '1.2rem', letterSpacing: '0.2em',
    }}>
      LOADING...
    </div>
  );

  return (
    <Router>
      <Routes>
        <Route path="/login" element={
          user ? <Navigate to="/" /> : <Login onLogin={setUser} />
        } />
        <Route element={<Layout user={user} onLogout={() => setUser(null)} />}>
          <Route path="/" element={
            user ? <Home user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/mods" element={
            user ? <Mods /> : <Navigate to="/login" />
          } />
          <Route path="/profiles" element={
            user ? <Profiles user={user} /> : <Navigate to="/login" />
          } />
          <Route path="/settings" element={
            user ? <Settings /> : <Navigate to="/login" />
          } />
        </Route>
      </Routes>
    </Router>
  );
}
