const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'data', 'transactions.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize database file if not exists
function initDB() {
  if (!fs.existsSync(DB_FILE)) {
    const today = new Date();
    const m = today.getMonth();
    const y = today.getFullYear();
    const d = (n) => new Date(y, m, n).toISOString().split('T')[0];
    const sample = [
      { id: 1, type: 'income',  desc: 'Part-time job',     amount: 5000, category: 'Other',         date: d(1)  },
      { id: 2, type: 'expense', desc: 'College canteen',   amount: 120,  category: 'Food',           date: d(2)  },
      { id: 3, type: 'expense', desc: 'Bus pass',          amount: 350,  category: 'Transport',      date: d(3)  },
      { id: 4, type: 'expense', desc: 'Textbooks',         amount: 800,  category: 'Education',      date: d(5)  },
      { id: 5, type: 'expense', desc: 'Movie night',       amount: 200,  category: 'Entertainment',  date: d(7)  },
      { id: 6, type: 'income',  desc: 'Scholarship',       amount: 3000, category: 'Other',          date: d(8)  },
      { id: 7, type: 'expense', desc: 'Lunch & snacks',    amount: 180,  category: 'Food',           date: d(9)  },
      { id: 8, type: 'expense', desc: 'Medicine',          amount: 250,  category: 'Health',         date: d(10) },
      { id: 9, type: 'expense', desc: 'Stationery',        amount: 150,  category: 'Shopping',       date: d(11) },
      { id: 10,type: 'expense', desc: 'Dinner with friends',amount:320,  category: 'Food',           date: d(12) },
    ];
    fs.writeFileSync(DB_FILE, JSON.stringify(sample, null, 2));
  }
}

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ─── API ROUTES ────────────────────────────────────────────────────────────────

// GET all transactions (with optional month filter)
app.get('/api/transactions', (req, res) => {
  try {
    let data = readDB();
    const { month, year } = req.query;
    if (month !== undefined && year !== undefined) {
      data = data.filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === parseInt(month) && d.getFullYear() === parseInt(year);
      });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
  }
});

// GET summary stats
app.get('/api/summary', (req, res) => {
  try {
    let data = readDB();
    const { month, year } = req.query;
    if (month !== undefined && year !== undefined) {
      data = data.filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === parseInt(month) && d.getFullYear() === parseInt(year);
      });
    }
    const income  = data.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = data.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const categories = {};
    data.filter(t => t.type === 'expense').forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });
    res.json({ success: true, data: { income, expense, balance: income - expense, categories } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch summary' });
  }
});

// GET monthly chart data (last 6 months)
app.get('/api/chart', (req, res) => {
  try {
    const all = readDB();
    const now = new Date();
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth(), y = d.getFullYear();
      const mData = all.filter(t => {
        const td = new Date(t.date);
        return td.getMonth() === m && td.getFullYear() === y;
      });
      result.push({
        month: d.toLocaleString('en-IN', { month: 'short' }),
        income:  mData.filter(t => t.type === 'income').reduce((s,t)=>s+t.amount,0),
        expense: mData.filter(t => t.type === 'expense').reduce((s,t)=>s+t.amount,0),
      });
    }
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch chart data' });
  }
});

// POST add new transaction
app.post('/api/transactions', (req, res) => {
  try {
    const { type, desc, amount, category, date } = req.body;
    if (!type || !desc || !amount || !date) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }
    const data = readDB();
    const newTxn = {
      id: data.length > 0 ? Math.max(...data.map(t => t.id)) + 1 : 1,
      type, desc, amount: parseFloat(amount),
      category: category || 'Other', date
    };
    data.unshift(newTxn);
    writeDB(data);
    res.status(201).json({ success: true, data: newTxn, message: 'Transaction added successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add transaction' });
  }
});

// DELETE transaction by ID
app.delete('/api/transactions/:id', (req, res) => {
  try {
    let data = readDB();
    const id = parseInt(req.params.id);
    const exists = data.find(t => t.id === id);
    if (!exists) return res.status(404).json({ success: false, message: 'Transaction not found' });
    data = data.filter(t => t.id !== id);
    writeDB(data);
    res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete transaction' });
  }
});

// ─── START SERVER ───────────────────────────────────────────────────────────────
initDB();
app.listen(PORT, () => {
  console.log(`\n✅ Server running at http://localhost:${PORT}`);
  console.log(`📊 Open your browser and go to: http://localhost:${PORT}\n`);
});
