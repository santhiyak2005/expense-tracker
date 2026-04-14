# 💸 SpendWise — Student Expense Tracker
### Full Stack Web App | Final Year Internship Project

---

## 🗂 Project Structure

```
expense-tracker/
├── server.js              ← Backend (Node.js + Express)
├── package.json           ← Dependencies
├── data/
│   └── transactions.json  ← Database (auto-created)
└── public/
    └── index.html         ← Frontend (HTML + CSS + JS)
```

---

## 🚀 How to Run

### Step 1 — Install dependencies
Open terminal in the project folder and run:
```
npm install
```

### Step 2 — Start the server
```
node server.js
```

### Step 3 — Open in browser
Go to: **http://localhost:3000**

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/transactions | Get all transactions |
| GET | /api/transactions?month=3&year=2026 | Filter by month |
| POST | /api/transactions | Add new transaction |
| DELETE | /api/transactions/:id | Delete a transaction |
| GET | /api/summary | Get income/expense summary |
| GET | /api/chart | Get last 6 months chart data |

---

## 🛠 Technologies Used

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | JSON file (fs module) |
| Charts | Chart.js |
| API | REST API |

---

## ✨ Features

- Add income & expense transactions
- 7 categories: Food, Transport, Education, Entertainment, Health, Shopping, Other
- Monthly filter
- Bar chart — 6-month income vs expense overview
- Donut chart — expense category split
- Category breakdown with progress bars
- Delete transactions
- Data persists in transactions.json (real file on disk)

---

## 👨‍💻 Author
Final Year Internship Project — 2026
