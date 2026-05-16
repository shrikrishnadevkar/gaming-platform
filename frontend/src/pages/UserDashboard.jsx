import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserDashboard = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [user, setUser] = useState(null);
  const [myTournaments, setMyTournaments] = useState([]);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawUpi, setWithdrawUpi] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  const fetchDashboardData = async () => {
    try {
      const userRes = await axios.get('http://localhost:5000/api/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(userRes.data);

      const tourneysRes = await axios.get('http://localhost:5000/api/my-tournaments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyTournaments(tourneysRes.data);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        localStorage.removeItem('token');
        window.location.reload();
      }
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? '/api/login' : '/api/register';
    try {
      const res = await axios.post(`http://localhost:5000${endpoint}`, { username, password });
      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('role', res.data.user.role);
        window.location.href = res.data.user.role === 'admin' ? '/admin' : '/dashboard';
      } else {
        alert("Registration successful. Please login.");
        setIsLogin(true);
      }
    } catch (err) {
      alert(err.response?.data?.error || "Auth error");
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/withdraw', 
        { amount: Number(withdrawAmount), upi_id: withdrawUpi },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);
      setWithdrawAmount('');
      setWithdrawUpi('');
      fetchDashboardData(); // Refresh balance
    } catch (err) {
      alert(err.response?.data?.error || "Withdrawal failed");
    }
  };

  if (!token) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="glass-panel" style={{ padding: '2.5rem', width: '100%', maxWidth: '400px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input 
              type="text" 
              placeholder="Username" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              required
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required
            />
            <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
              {isLogin ? 'Login' : 'Sign Up'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)' }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span style={{ color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? 'Sign up' : 'Login'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  if (!user) return <div className="container">Loading...</div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem' }}>Welcome, <span className="text-gradient">{user.username}</span></h1>
        <div className="glass-panel" style={{ padding: '1rem 2rem', textAlign: 'center' }}>
          <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.9rem' }}>Wallet Balance</span>
          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent)' }}>₹{user.balance}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>My Tournaments</h2>
          {myTournaments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>You haven't joined any tournaments yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {myTournaments.map(t => (
                <div key={t.id} style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{t.title}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Status: 
                      <span style={{ color: t.payment_status === 'approved' ? 'var(--accent)' : 'orange', marginLeft: '0.5rem' }}>
                        {t.payment_status.toUpperCase()}
                      </span>
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {t.payment_status === 'approved' ? (
                      <div style={{ background: 'rgba(126, 34, 206, 0.2)', border: '1px solid var(--primary)', padding: '0.75rem 1.5rem', borderRadius: '0.5rem' }}>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Room ID: <span style={{ color: '#fff', fontWeight: 'bold' }}>{t.room_id || 'Waiting...'}</span></p>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Password: <span style={{ color: '#fff', fontWeight: 'bold' }}>{t.room_password || 'Waiting...'}</span></p>
                      </div>
                    ) : (
                      <p style={{ color: 'var(--text-muted)' }}>Awaiting approval</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Withdraw Winnings</h2>
          <form onSubmit={handleWithdraw} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Amount (₹)</label>
              <input 
                type="number" 
                value={withdrawAmount} 
                onChange={e => setWithdrawAmount(e.target.value)} 
                required 
                max={user.balance}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Your UPI ID</label>
              <input 
                type="text" 
                value={withdrawUpi} 
                onChange={e => setWithdrawUpi(e.target.value)} 
                required 
                placeholder="e.g. user@upi"
                style={{ width: '100%' }}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>Request Withdrawal</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
