// server.js
const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());

// Helper: convert SQLite's 0/1 `done` into a real boolean for API responses
function toApiTask(row) {
  return { id: row.id, title: row.title, done: !!row.done };
}

// --- Stage 1: GET /tasks — return every task -------------------------------
app.get('/tasks', (req, res) => {
  const rows = db.prepare('SELECT * FROM tasks').all();
  res.json(rows.map(toApiTask));
});

// --- Stage 1: GET /tasks/:id — return a single task ------------------------
app.get('/tasks/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);

  if (!row) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json(toApiTask(row));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});