const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const initDb = () => {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      balance INTEGER DEFAULT 0,
      upi_id TEXT
    )`);

    // Tournaments table
    db.run(`CREATE TABLE IF NOT EXISTS tournaments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      entry_fee INTEGER NOT NULL,
      prize_pool TEXT NOT NULL,
      start_time TEXT NOT NULL,
      room_id TEXT,
      room_password TEXT,
      status TEXT DEFAULT 'upcoming'
    )`);

    // Participants table
    db.run(`CREATE TABLE IF NOT EXISTS participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      tournament_id INTEGER,
      payment_status TEXT DEFAULT 'pending',
      transaction_id TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (tournament_id) REFERENCES tournaments(id),
      UNIQUE(user_id, tournament_id)
    )`);

    // Withdrawals table
    db.run(`CREATE TABLE IF NOT EXISTS withdrawals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      amount INTEGER NOT NULL,
      upi_id TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Create a default admin if it doesn't exist
    db.get("SELECT * FROM users WHERE role = 'admin'", (err, row) => {
      if (!row) {
        const hash = bcrypt.hashSync('admin123', 10);
        db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", ['admin', hash, 'admin']);
      }
    });
  });
};

initDb();

module.exports = db;
