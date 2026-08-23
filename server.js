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


app.post('/tasks', (req, res) => {
  const { title, done } = req.body;

  // Assignment 1-dəki eyni validasiya qaydası: title mütləqdir
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  const insert = db.prepare('INSERT INTO tasks (title, done) VALUES (?, ?)');
  const result = insert.run(title, done ? 1 : 0);

  // result.lastInsertRowid — SQLite-ın yeni sətrə verdiyi id
  const newRow = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);

  res.status(201).json(toApiTask(newRow));
});



// --- Stage 3: PUT /tasks/:id — update a task --------------------------------
app.put('/tasks/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
 
  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }
 
  const { title, done } = req.body;
 
  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return res.status(400).json({ error: 'Title is required' });
  }
 
  // Fall back to existing values for any field not provided
  const newTitle = title !== undefined ? title : existing.title;
  const newDone = done !== undefined ? (done ? 1 : 0) : existing.done;
 
  db.prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ?')
    .run(newTitle, newDone, req.params.id);
 
  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  res.json(toApiTask(updated));
});



// --- Stage 3: DELETE /tasks/:id — remove a task -----------------------------
app.delete('/tasks/:id', (req,res) => {
    const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);

    if(!existing) {
        return res.status(404).json({error: 'Task not found'});
    }

    db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
    res.status(204).send();
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});