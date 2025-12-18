const express = require('express')
const cors = require('cors')
const fs = require('fs').promises
const path = require('path')

const app = express()
const PORT = process.env.PORT || 4000
const DATA_FILE = path.join(__dirname, '..', 'database', 'todos.json')

const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'

app.use(cors({ origin: CORS_ORIGIN }))
app.use(express.json())

async function loadTodos() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8')
    return JSON.parse(raw)
  } catch (err) {
    if (err.code === 'ENOENT') return []
    throw err
  }
}

async function saveTodos(todos) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true })
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), 'utf8')
}

// GET /api/todos
app.get('/api/todos', async (req, res, next) => {
  try {
    const todos = await loadTodos()
    res.json(todos)
  } catch (err) {
    next(err)
  }
})

// POST /api/todos
app.post('/api/todos', async (req, res, next) => {
  try {
    const { text } = req.body
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Invalid todo text' })
    }
    const todos = await loadTodos()
    const newTodo = { id: Date.now().toString(), text: text.trim(), done: false }
    todos.unshift(newTodo)
    await saveTodos(todos)
    res.status(201).json(newTodo)
  } catch (err) {
    next(err)
  }
})

// PUT /api/todos/:id
app.put('/api/todos/:id', async (req, res, next) => {
  try {
    const id = req.params.id
    const { text, done } = req.body
    const todos = await loadTodos()
    const idx = todos.findIndex(t => t.id === id)
    if (idx === -1) return res.status(404).json({ error: 'Todo not found' })
    if (text !== undefined) {
      if (typeof text !== 'string') return res.status(400).json({ error: 'Invalid text' })
      todos[idx].text = text.trim()
    }
    if (done !== undefined) {
      todos[idx].done = Boolean(done)
    }
    await saveTodos(todos)
    res.json(todos[idx])
  } catch (err) {
    next(err)
  }
})

// DELETE /api/todos/:id
app.delete('/api/todos/:id', async (req, res, next) => {
  try {
    const id = req.params.id
    const todos = await loadTodos()
    const filtered = todos.filter(t => t.id !== id)
    if (filtered.length === todos.length) return res.status(404).json({ error: 'Todo not found' })
    await saveTodos(filtered)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`Todo backend listening on http://localhost:${PORT}`)
})
