## Database

### Why SQLite?
SQLite was chosen because it requires no separate database server to install
or run — the entire database lives in a single file (`tasks.db`) alongside
the project code. This makes it ideal for a small project like this one:
zero setup, works the same on every machine, and is easy to inspect directly
with a tool like DB Browser for SQLite.

### Where the database file is stored
The database file is created automatically at the project root as
`tasks.db` the first time the server starts. It is not committed to Git
(see `.gitignore`) — it will be generated fresh, with three example tasks
seeded automatically, whenever someone clones the repo and runs the app.

### How to start the project
```bash
npm install
node server.js
```
The server starts on `http://localhost:3000`. On first run, it creates
`tasks.db`, creates the `tasks` table, and seeds three example tasks.

### Database viewer screenshot
![alt text](./db_browser.png);

### Example SQL query
```sql
UPDATE tasks SET done = 1;
```
Running this in DB Browser for SQLite marks every task as completed. After
writing the change to disk, calling `GET /tasks` on the running API
immediately reflects the update — confirming the API and the database are
reading from the same source of truth.