import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Clock, Users, Swords } from 'lucide-react';

const Home = () => {
  const [tournaments, setTournaments] = useState([]);

  useEffect(() => {
    // Fetch tournaments from backend
    axios.get('http://localhost:5000/api/tournaments')
      .then(res => setTournaments(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="container animate-fade-in">
      <section style={{ textAlign: 'center', padding: '4rem 0', marginTop: '2rem' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>
          Dominate the <span className="text-gradient">Battleground</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
          Join high-stakes tournaments, showcase your skills, and win massive prize pools. 
          Clash Squads, Battle Royale, and Customs starting every 30 minutes.
        </p>
      </section>

      <section>
        <h2 style={{ fontSize: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          Upcoming Tournaments
        </h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {tournaments.length === 0 && (
             <p style={{ color: 'var(--text-muted)' }}>No upcoming tournaments found. Check back later!</p>
          )}
          {tournaments.map(tournament => (
            <div key={tournament.id} className="glass-panel" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ 
                height: '160px', 
                background: 'linear-gradient(45deg, #1f0b35, #3d0d54)', 
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                 <Swords size={64} color="rgba(255,255,255,0.1)" style={{ position: 'absolute' }} />
                 <span style={{ 
                   position: 'absolute', top: '1rem', right: '1rem', 
                   background: 'rgba(0,0,0,0.6)', padding: '0.25rem 0.75rem', 
                   borderRadius: '2rem', fontSize: '0.875rem', color: 'var(--accent)'
                 }}>
                   {tournament.status.toUpperCase()}
                 </span>
                 <h3 style={{ fontSize: '1.5rem', zIndex: 1 }}>{tournament.title}</h3>
              </div>
              
              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Users size={18} /> {tournament.type}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={18} /> {tournament.start_time}
                  </span>
                </div>
                
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem', marginTop: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Entry Fee</span>
                    <span style={{ fontWeight: 'bold' }}>₹{tournament.entry_fee}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Prize Pool</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{tournament.prize_pool}</span>
                  </div>
                </div>
                
                <Link to={`/tournament/${tournament.id}`} style={{ width: '100%', textAlign: 'center' }} className="btn-primary">
                  View Details & Join
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
