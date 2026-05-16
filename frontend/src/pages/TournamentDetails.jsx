import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QrCode, ArrowLeft, Info } from 'lucide-react';

const TournamentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch specific tournament
    axios.get(`http://localhost:5000/api/tournaments`)
      .then(res => {
        const found = res.data.find(t => t.id.toString() === id);
        setTournament(found);
      })
      .catch(err => console.error(err));
  }, [id]);

  const handleJoinClick = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login first to join the tournament.");
      navigate('/dashboard');
      return;
    }
    setShowPayment(true);
  };

  const submitPayment = () => {
    if (!transactionId) {
      alert("Please enter the Transaction ID (UTR).");
      return;
    }
    
    const token = localStorage.getItem('token');
    setLoading(true);
    axios.post('http://localhost:5000/api/join', 
      { tournament_id: tournament.id, transaction_id: transactionId },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(res => {
      alert(res.data.message);
      navigate('/dashboard');
    })
    .catch(err => {
      alert(err.response?.data?.error || "An error occurred");
    })
    .finally(() => setLoading(false));
  };

  if (!tournament) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading...</div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem' }}>
      <button onClick={() => navigate(-1)} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', padding: '0.5rem 1rem' }}>
        <ArrowLeft size={18} /> Back
      </button>

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{tournament.title}</h1>
          <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)' }}>
            <span>Type: <strong style={{ color: 'var(--text-main)' }}>{tournament.type}</strong></span>
            <span>|</span>
            <span>Starts: <strong style={{ color: 'var(--text-main)' }}>{tournament.start_time}</strong></span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '1rem' }}>
            <h3 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Entry Fee</h3>
            <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>₹{tournament.entry_fee}</p>
          </div>
          <div style={{ background: 'rgba(126, 34, 206, 0.1)', border: '1px solid var(--primary)', padding: '1.5rem', borderRadius: '1rem' }}>
            <h3 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>Prize Pool</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{tournament.prize_pool}</p>
          </div>
        </div>

        {!showPayment ? (
          <button onClick={handleJoinClick} className="btn-primary" style={{ width: '100%', fontSize: '1.25rem', padding: '1rem' }}>
            Join Tournament
          </button>
        ) : (
          <div className="glass-panel" style={{ padding: '2rem', background: 'rgba(0,0,0,0.5)', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '1rem' }}>Complete Payment</h2>
            <div style={{ background: '#fff', padding: '1rem', display: 'inline-block', borderRadius: '1rem', marginBottom: '1rem' }}>
               <img src="/scanner.jpg" alt="UPI QR Code Scanner" style={{ width: '200px', height: '200px', objectFit: 'contain' }} onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/200?text=Missing+scanner.jpg" }} />
            </div>
            <p style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Scan to Pay</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent)', marginBottom: '2rem' }}>
              UPI ID: shrikrishnadevkar60@oksbi
            </p>
            
            <div style={{ textAlign: 'left', maxWidth: '400px', margin: '0 auto' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Enter Transaction ID (12-digit UTR)</label>
              <input 
                type="text" 
                value={transactionId} 
                onChange={e => setTransactionId(e.target.value)}
                placeholder="e.g. 312345678901"
                style={{ width: '100%', marginBottom: '1.5rem' }}
              />
              <button onClick={submitPayment} disabled={loading} className="btn-primary" style={{ width: '100%' }}>
                {loading ? 'Submitting...' : 'Confirm Payment & Join'}
              </button>
            </div>
            <div style={{ marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
               <Info size={16} /> After submission, please wait for admin approval.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TournamentDetails;
