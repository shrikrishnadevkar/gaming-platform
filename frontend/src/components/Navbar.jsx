import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trophy, User, LogOut, Shield } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  // Mock auth state for UI purposes initially
  const isLoggedIn = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
    window.location.reload();
  };

  return (
    <nav style={{
      position: 'fixed', top: 0, width: '100%', zIndex: 50,
      background: 'rgba(10, 10, 15, 0.8)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)'
    }}>
      <div className="container" style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '80px'
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Trophy color="var(--primary)" size={32} />
          <span style={{ fontSize: '1.5rem', fontWeight: 800 }} className="text-gradient">
            ArenaX
          </span>
        </Link>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {isLoggedIn ? (
            <>
              {userRole === 'admin' ? (
                <Link to="/admin" className="btn-outline" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Shield size={18} /> Admin
                </Link>
              ) : (
                <Link to="/dashboard" className="btn-outline" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <User size={18} /> Dashboard
                </Link>
              )}
              <button onClick={handleLogout} className="btn-primary" style={{ padding: '0.5rem', borderRadius: '50%' }}>
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <Link to="/dashboard" className="btn-primary">Login / Sign Up</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
