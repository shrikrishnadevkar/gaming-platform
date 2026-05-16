import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('tournaments'); // tournaments, approvals, withdrawals, balance
  const [tournaments, setTournaments] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);

  // Form states
  const [newTournament, setNewTournament] = useState({ title: '', type: 'Clash Squad', entry_fee: 0, prize_pool: '', start_time: '', room_id: '', room_password: '' });
  const [roomUpdate, setRoomUpdate] = useState({ id: '', room_id: '', room_password: '', status: 'upcoming' });
  const [balanceUpdate, setBalanceUpdate] = useState({ username: '', amount: 0 });

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  useEffect(() => {
    if (role !== 'admin') {
      window.location.href = '/dashboard';
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const tRes = await axios.get('http://localhost:5000/api/tournaments');
      setTournaments(tRes.data);

      const pRes = await axios.get('http://localhost:5000/api/admin/participants', { headers: { Authorization: `Bearer ${token}` } });
      setParticipants(pRes.data);

      const wRes = await axios.get('http://localhost:5000/api/admin/withdrawals', { headers: { Authorization: `Bearer ${token}` } });
      setWithdrawals(wRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTournament = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/tournaments', newTournament, { headers: { Authorization: `Bearer ${token}` } });
      alert('Tournament created!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  };

  const handleUpdateRoom = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/tournaments/${roomUpdate.id}`, roomUpdate, { headers: { Authorization: `Bearer ${token}` } });
      alert('Room updated!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  };

  const handleApprovePayment = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/admin/approve-payment/${id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
      alert('Approved!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  };

  const handleApproveWithdrawal = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/admin/approve-withdrawal/${id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
      alert('Withdrawal Approved!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  };

  const handleAddBalance = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/admin/add-balance', balanceUpdate, { headers: { Authorization: `Bearer ${token}` } });
      alert('Balance added!');
      setBalanceUpdate({ username: '', amount: 0 });
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  };

  if (role !== 'admin') return null;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem' }}>
      <h1 style={{ marginBottom: '2rem', fontSize: '2.5rem' }}>Admin <span className="text-gradient">Control Panel</span></h1>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        {['tournaments', 'approvals', 'withdrawals', 'balance'].map(tab => (
          <button 
            key={tab} 
            onClick={() => setActiveTab(tab)}
            className={activeTab === tab ? 'btn-primary' : 'btn-outline'}
            style={{ textTransform: 'capitalize' }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'tournaments' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2>Create Tournament</h2>
            <form onSubmit={handleCreateTournament} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <input type="text" placeholder="Title (e.g. Weekly Clash Squad)" value={newTournament.title} onChange={e => setNewTournament({...newTournament, title: e.target.value})} required />
              <select value={newTournament.type} onChange={e => setNewTournament({...newTournament, type: e.target.value})}>
                <option>Clash Squad</option>
                <option>Battle Royale (Bermuda)</option>
                <option>Custom Room</option>
                <option>Solo</option>
                <option>Duo</option>
                <option>Squad</option>
              </select>
              <input type="number" placeholder="Entry Fee (₹)" value={newTournament.entry_fee} onChange={e => setNewTournament({...newTournament, entry_fee: e.target.value})} required />
              <input type="text" placeholder="Prize Pool (e.g. 1000 Diamonds)" value={newTournament.prize_pool} onChange={e => setNewTournament({...newTournament, prize_pool: e.target.value})} required />
              <input type="text" placeholder="Start Time (e.g. 'Today at 5:00 PM' or 'In 30 mins')" value={newTournament.start_time} onChange={e => setNewTournament({...newTournament, start_time: e.target.value})} required />
              <input type="text" placeholder="Room ID (Optional)" value={newTournament.room_id} onChange={e => setNewTournament({...newTournament, room_id: e.target.value})} />
              <input type="text" placeholder="Room Password (Optional)" value={newTournament.room_password} onChange={e => setNewTournament({...newTournament, room_password: e.target.value})} />
              <button type="submit" className="btn-primary">Create</button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2>Update Room Credentials</h2>
            <form onSubmit={handleUpdateRoom} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <select value={roomUpdate.id} onChange={e => setRoomUpdate({...roomUpdate, id: e.target.value})} required>
                <option value="">Select Tournament</option>
                {tournaments.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
              <input type="text" placeholder="Room ID" value={roomUpdate.room_id} onChange={e => setRoomUpdate({...roomUpdate, room_id: e.target.value})} />
              <input type="text" placeholder="Password" value={roomUpdate.room_password} onChange={e => setRoomUpdate({...roomUpdate, room_password: e.target.value})} />
              <select value={roomUpdate.status} onChange={e => setRoomUpdate({...roomUpdate, status: e.target.value})}>
                <option value="upcoming">Upcoming</option>
                <option value="live">Live / Room Created</option>
                <option value="completed">Completed</option>
              </select>
              <button type="submit" className="btn-primary">Update & Publish</button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'approvals' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2>Pending Payment Approvals</h2>
          {participants.length === 0 ? <p>No pending approvals.</p> : (
            <table style={{ width: '100%', marginTop: '1rem', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '1rem 0' }}>User</th>
                  <th>Tournament</th>
                  <th>Transaction ID (UTR)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {participants.map(p => (
                  <tr key={p.participant_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem 0' }}>{p.username}</td>
                    <td>{p.title}</td>
                    <td style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{p.transaction_id}</td>
                    <td>
                      <button onClick={() => handleApprovePayment(p.participant_id)} className="btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
                        Verify & Approve
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'withdrawals' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2>Pending Withdrawals</h2>
          {withdrawals.length === 0 ? <p>No pending withdrawals.</p> : (
            <table style={{ width: '100%', marginTop: '1rem', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '1rem 0' }}>User</th>
                  <th>Amount</th>
                  <th>UPI ID</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map(w => (
                  <tr key={w.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem 0' }}>{w.username}</td>
                    <td style={{ color: 'var(--accent)', fontWeight: 'bold' }}>₹{w.amount}</td>
                    <td>{w.upi_id}</td>
                    <td>
                      <button onClick={() => handleApproveWithdrawal(w.id)} className="btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
                        Mark as Paid
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'balance' && (
         <div className="glass-panel" style={{ padding: '2rem', maxWidth: '500px' }}>
          <h2>Reward User (Add Balance)</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>After a tournament, add winnings to a user's wallet here.</p>
          <form onSubmit={handleAddBalance} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input type="text" placeholder="Username" value={balanceUpdate.username} onChange={e => setBalanceUpdate({...balanceUpdate, username: e.target.value})} required />
            <input type="number" placeholder="Amount (₹)" value={balanceUpdate.amount} onChange={e => setBalanceUpdate({...balanceUpdate, amount: e.target.value})} required />
            <button type="submit" className="btn-primary">Add Winnings</button>
          </form>
         </div>
      )}
    </div>
  );
};

export default AdminDashboard;
