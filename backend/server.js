const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'your_super_secret_key_for_jwt_which_should_be_in_env_file';

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }
  next();
};

// --- AUTH ROUTES ---

app.post('/api/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  const hash = bcrypt.hashSync(password, 10);
  db.run("INSERT INTO users (username, password) VALUES (?, ?)", [username, hash], function(err) {
    if (err) return res.status(400).json({ error: 'Username might already exist' });
    res.json({ message: 'User registered successfully', id: this.lastID });
  });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
    if (err || !user) return res.status(400).json({ error: 'User not found' });
    
    if (bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET);
      res.json({ token, user: { id: user.id, username: user.username, role: user.role, balance: user.balance } });
    } else {
      res.status(400).json({ error: 'Invalid password' });
    }
  });
});

app.get('/api/me', authenticateToken, (req, res) => {
  db.get("SELECT id, username, role, balance, upi_id FROM users WHERE id = ?", [req.user.id], (err, user) => {
    if (err || !user) return res.sendStatus(404);
    res.json(user);
  });
});

// --- TOURNAMENT ROUTES ---

app.get('/api/tournaments', (req, res) => {
  db.all("SELECT * FROM tournaments", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/tournaments', authenticateToken, isAdmin, (req, res) => {
  const { title, type, entry_fee, prize_pool, start_time, room_id, room_password } = req.body;
  db.run("INSERT INTO tournaments (title, type, entry_fee, prize_pool, start_time, room_id, room_password) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [title, type, entry_fee, prize_pool, start_time, room_id, room_password], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, message: 'Tournament created' });
  });
});

app.put('/api/tournaments/:id', authenticateToken, isAdmin, (req, res) => {
  const { room_id, room_password, status } = req.body;
  db.run("UPDATE tournaments SET room_id = ?, room_password = ?, status = ? WHERE id = ?",
    [room_id, room_password, status, req.params.id], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Tournament updated' });
  });
});

// --- PARTICIPANT ROUTES ---

app.post('/api/join', authenticateToken, (req, res) => {
  const { tournament_id, transaction_id } = req.body;
  db.run("INSERT INTO participants (user_id, tournament_id, transaction_id) VALUES (?, ?, ?)",
    [req.user.id, tournament_id, transaction_id], function(err) {
      if (err) return res.status(400).json({ error: 'Already requested or invalid details' });
      res.json({ message: 'Join request sent. Awaiting admin approval.' });
  });
});

app.get('/api/my-tournaments', authenticateToken, (req, res) => {
  db.all(`SELECT t.*, p.payment_status FROM tournaments t 
          JOIN participants p ON t.id = p.tournament_id 
          WHERE p.user_id = ?`, [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/admin/participants', authenticateToken, isAdmin, (req, res) => {
  db.all(`SELECT p.id as participant_id, p.payment_status, p.transaction_id, u.username, t.title, t.id as tournament_id
          FROM participants p
          JOIN users u ON p.user_id = u.id
          JOIN tournaments t ON p.tournament_id = t.id
          WHERE p.payment_status = 'pending'`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/admin/approve-payment/:id', authenticateToken, isAdmin, (req, res) => {
  db.run("UPDATE participants SET payment_status = 'approved' WHERE id = ?", [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Payment approved' });
  });
});

// --- WITHDRAWAL ROUTES ---

app.post('/api/withdraw', authenticateToken, (req, res) => {
  const { amount, upi_id } = req.body;
  db.get("SELECT balance FROM users WHERE id = ?", [req.user.id], (err, user) => {
    if (err || !user) return res.status(400).json({ error: 'User not found' });
    if (user.balance < amount) return res.status(400).json({ error: 'Insufficient balance' });

    db.serialize(() => {
      db.run("UPDATE users SET balance = balance - ?, upi_id = ? WHERE id = ?", [amount, upi_id, req.user.id]);
      db.run("INSERT INTO withdrawals (user_id, amount, upi_id) VALUES (?, ?, ?)", [req.user.id, amount, upi_id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Withdrawal requested' });
      });
    });
  });
});

app.get('/api/admin/withdrawals', authenticateToken, isAdmin, (req, res) => {
  db.all(`SELECT w.*, u.username FROM withdrawals w
          JOIN users u ON w.user_id = u.id
          WHERE w.status = 'pending'`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/admin/approve-withdrawal/:id', authenticateToken, isAdmin, (req, res) => {
  db.run("UPDATE withdrawals SET status = 'approved' WHERE id = ?", [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Withdrawal approved' });
  });
});

// Add balance to user
app.post('/api/admin/add-balance', authenticateToken, isAdmin, (req, res) => {
    const { username, amount } = req.body;
    db.run("UPDATE users SET balance = balance + ? WHERE username = ?", [amount, username], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
        res.json({ message: 'Balance added successfully' });
    });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
