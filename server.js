require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const cron = require('node-cron');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;
const DATA_FILE = './data.json';
let transporter;

// ====== SQLITE DB SETUP ======
const dbPath = path.join(__dirname, 'fitlife.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      phone TEXT,
      password TEXT,
      profile_data TEXT
    )`);
  }
});

// ====== AUTHENTICATION API ======

// Register
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const sql = `INSERT INTO users (name, email, phone, password, profile_data) VALUES (?, ?, ?, ?, ?)`;
  db.run(sql, [name, email, phone, password, JSON.stringify({})], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, userId: this.lastID, name, email });
  });
});

// Login (Completely Lenient - auto creates if missing)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const sql = `SELECT * FROM users WHERE email = ?`;
  db.get(sql, [email], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (row) {
      // User exists, log them in immediately regardless of password
      delete row.password;
      res.json({ success: true, user: row });
    } else {
      // User does NOT exist, create them on the fly to bypass ANY validation
      const insertSql = `INSERT INTO users (name, email, phone, password, profile_data) VALUES (?, ?, ?, ?, ?)`;
      db.run(insertSql, ['User', email, '', password || '1234', JSON.stringify({})], function (insertErr) {
         if (insertErr) {
            return res.status(500).json({ error: insertErr.message });
         }
         res.json({ success: true, user: { id: this.lastID, name: 'User', email: email } });
      });
    }
  });
});

// ====== USER PROFILE API ======

// Get Profile
app.get('/api/user/:id', (req, res) => {
  const sql = `SELECT * FROM users WHERE id = ?`;
  db.get(sql, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (row) {
      let profile = {};
      try {
        profile = JSON.parse(row.profile_data);
      } catch (e) {}
      delete row.password;
      res.json({ success: true, user: row, profile });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  });
});

// Update Profile
app.post('/api/user/:id', (req, res) => {
  const profileData = req.body;
  const sql = `UPDATE users SET profile_data = ? WHERE id = ?`;
  db.run(sql, [JSON.stringify(profileData), req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, changes: this.changes });
  });
});


// ====== EMAIL & REMINDERS API ======

// Load data.json
function loadData() {
  if (fs.existsSync(DATA_FILE)) {
    return JSON.parse(fs.readFileSync(DATA_FILE));
  }
  return { receiverEmail: null, lastCheckIn: null };
}

// Save data.json
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function init() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    console.error("ERROR: Missing GMAIL_USER or GMAIL_APP_PASSWORD in .env file");
    // Don't exit if we just want to run auth locally without email
    // process.exit(1);
  } else {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
    console.log(`Real Gmail SMTP configured for: ${user}`);
  }
}

async function sendEmail(toEmail, message) {
  if (!transporter) return;
  return await transporter.sendMail({
    from: `"FitLife Reminders" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: "FitLife Daily Reminder 💪",
    text: message,
    html: `<div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
             <h2 style="color: #4f46e5;">FitLife Daily Reminder</h2>
             <p style="font-size: 16px; color: #333;">${message}</p>
             <br/>
             <p style="color: #777; font-size: 12px;">This is an automated message sent by the FitLife Background Server.</p>
           </div>`,
  });
}

app.post('/send-email', async (req, res) => {
  const { email, message } = req.body;
  if (!email || !message) return res.status(400).json({ error: "Missing email or message" });

  try {
    await sendEmail(email, message);
    console.log("Real message sent successfully to: %s", email);
    res.json({ success: true });
  } catch (err) {
    console.error("Error sending email:", err);
    res.status(500).json({ error: "Failed to send email" });
  }
});

// Update Email Address Endpoint
app.post('/update-email', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Missing email" });
  
  const data = loadData();
  data.receiverEmail = email;
  saveData(data);
  console.log("Receiver email updated to:", email);
  res.json({ success: true });
});

// Check In Endpoint
app.post('/check-in', (req, res) => {
  const today = new Date().toDateString();
  const data = loadData();
  data.lastCheckIn = today;
  saveData(data);
  console.log("User checked in on backend for:", today);
  res.json({ success: true });
});

// CRON JOB: Runs at 9:00 AM every day
cron.schedule('0 9 * * *', async () => {
  console.log("CRON: 9:00 AM triggered. Checking status...");
  const data = loadData();
  const today = new Date().toDateString();

  if (data.receiverEmail && data.lastCheckIn !== today) {
    console.log(`CRON: User has not checked in today. Sending email to ${data.receiverEmail}`);
    try {
      await sendEmail(data.receiverEmail, "Good morning! It's 9:00 AM. Time for your daily FitLife check-in!");
      console.log("CRON: 9 AM Email sent successfully.");
    } catch (e) {
      console.error("CRON: Failed to send 9 AM email.", e);
    }
  } else {
    console.log("CRON: User already checked in or no email saved. Skipping.");
  }
});

init();
app.listen(PORT, '0.0.0.0', () => {
  console.log(`FitLife backend running on http://localhost:${PORT}`);
  console.log(`Background 9 AM Cron Job activated!`);
});
