const path = require('path')
const fs = require('fs')
const sqlite3 = require('sqlite3').verbose()

const DB_DIR = path.join(__dirname, '..', 'database')
const DB_FILE = path.join(DB_DIR, 'todos.db')

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true })

const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error('Failed to open database:', err)
    process.exit(1)
  }
})

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err)
      resolve(this)
    })
  })
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err)
      resolve(rows)
    })
  })
}

async function init() {
  const initSqlPath = path.join(DB_DIR, 'init.sql')
  if (fs.existsSync(initSqlPath)) {
    const sql = fs.readFileSync(initSqlPath, 'utf8')
    await run(sql)
  } else {
    await run(`CREATE TABLE IF NOT EXISTS todos (id TEXT PRIMARY KEY, title TEXT NOT NULL, completed INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`)
  }
}

async function getAllTodos() {
  const rows = await all('SELECT id, title, completed, created_at, scheduled_date FROM todos ORDER BY created_at DESC')
  return rows.map(r => ({ id: r.id, text: r.title, completed: Boolean(r.completed), created_at: r.created_at, scheduled_date: r.scheduled_date }))
}

async function createTodo(title, scheduled_date = null) {
  const id = Date.now().toString()
  const created_at = new Date().toISOString()
  await run('INSERT INTO todos (id, title, completed, created_at, scheduled_date) VALUES (?, ?, 0, ?, ?)', [id, title, created_at, scheduled_date])
  return { id, text: title, completed: false, created_at, scheduled_date }
}

async function updateTodo(id, fields = {}) {
  const sets = []
  const params = []
  if (fields.title !== undefined) { sets.push('title = ?'); params.push(fields.title) }
  if (fields.completed !== undefined) { sets.push('completed = ?'); params.push(fields.completed ? 1 : 0) }
  if (fields.scheduled_date !== undefined) { sets.push('scheduled_date = ?'); params.push(fields.scheduled_date) }
  if (sets.length === 0) throw new Error('No fields to update')
  params.push(id)
  await run(`UPDATE todos SET ${sets.join(', ')} WHERE id = ?`, params)
  const rows = await all('SELECT id, title, completed, created_at, scheduled_date FROM todos WHERE id = ?', [id])
  if (rows.length === 0) return null
  const r = rows[0]
  return { id: r.id, text: r.title, completed: Boolean(r.completed), created_at: r.created_at, scheduled_date: r.scheduled_date }
}

async function deleteTodo(id) {
  const info = await run('DELETE FROM todos WHERE id = ?', [id])
  return info.changes > 0
}

module.exports = { init, getAllTodos, createTodo, updateTodo, deleteTodo, db }
