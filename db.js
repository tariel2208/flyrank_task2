// db.js
// Sets up the SQLite database connection, creates the `tasks` table if it
// doesn't exist yet, and seeds three example tasks the very first time the
// app runs (i.e. only when the table is empty).

const Database = require('better-sqlite3');
const path = require('path');

// This creates tasks.db in the project root the first time it's opened.
const db = new Database(path.join(__dirname, 'tasks.db'));

// --- Stage 0: create the table if it doesn't already exist -----------------
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done  BOOLEAN NOT NULL DEFAULT 0
  )
`);

// --- Seed example tasks only if the table is currently empty ---------------
const { count } = db.prepare('SELECT COUNT(*) AS count FROM tasks').get();

if (count === 0) {
  const insert = db.prepare('INSERT INTO tasks (title, done) VALUES (?, ?)');
  const seedMany = db.transaction((tasks) => {
    for (const task of tasks) insert.run(task.title, task.done ? 1 : 0);
  });

  seedMany([
    { title: 'Buy milk', done: 0 },
    { title: 'Walk the dog', done: 0 },
    { title: 'Finish W3 assignment', done: 1 },
  ]);

  console.log('Seeded 3 example tasks into tasks.db');
}

module.exports = db;