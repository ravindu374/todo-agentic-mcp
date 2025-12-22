const express = require('express')
const cors = require('cors')
const path = require('path')
const db = require('./db')

const app = express()
const PORT = process.env.PORT || 4000
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'

app.use(cors({ origin: CORS_ORIGIN }))
app.use(express.json())

async function start() {
  try {
    await db.init()

    // GET /api/todos
    app.get('/api/todos', async (req, res, next) => {
      try {
        const todos = await db.getAllTodos()
        res.json(todos)
      } catch (err) {
        next(err)
      }
    })

    // POST /api/todos
    app.post('/api/todos', async (req, res, next) => {
      try {
        const { text, scheduled_date } = req.body
        if (!text || typeof text !== 'string') {
          return res.status(400).json({ error: 'Invalid todo text' })
        }
        const created = await db.createTodo(text.trim(), scheduled_date || null)
        res.status(201).json(created)
      } catch (err) {
        next(err)
      }
    })

    // PUT /api/todos/:id
    app.put('/api/todos/:id', async (req, res, next) => {
      try {
        const id = req.params.id
        const { text, done, completed, scheduled_date } = req.body
        // accept either `done` (old clients) or `completed` (current frontend)
        const completedFlag = completed !== undefined ? completed : done
        const updated = await db.updateTodo(id, { title: text, completed: completedFlag, scheduled_date })
        if (!updated) return res.status(404).json({ error: 'Todo not found' })
        res.json(updated)
      } catch (err) {
        if (err.message === 'No fields to update') return res.status(400).json({ error: 'No fields to update' })
        next(err)
      }
    })

    // DELETE /api/todos/:id
    app.delete('/api/todos/:id', async (req, res, next) => {
      try {
        const id = req.params.id
        const ok = await db.deleteTodo(id)
        if (!ok) return res.status(404).json({ error: 'Todo not found' })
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
  } catch (err) {
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

start()
