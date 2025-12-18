import React, { useEffect, useState } from 'react'

const API_BASE = 'http://localhost:3001/api/todos'

export default function TodoApp() {
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function fetchTodos() {
      try {
        const res = await fetch(API_BASE)
        if (!res.ok) throw new Error('Failed to fetch')
        const data = await res.json()
        if (mounted) setTasks(data)
      } catch (err) {
        console.error('Could not load todos', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    fetchTodos()
    return () => { mounted = false }
  }, [])

  async function addTask(e) {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: t })
      })
      if (!res.ok) throw new Error('Failed to create')
      const created = await res.json()
      setTasks(prev => [created, ...prev])
      setText('')
    } catch (err) {
      console.error(err)
      alert('Could not add task')
    }
  }

  async function toggleDone(id) {
    const task = tasks.find(t => t.id === id)
    if (!task) return
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done: !task.done })
      })
      if (!res.ok) throw new Error('Failed to update')
      const updated = await res.json()
      setTasks(prev => prev.map(t => (t.id === id ? updated : t)))
    } catch (err) {
      console.error(err)
      alert('Could not update task')
    }
  }

  async function deleteTask(id) {
    if (!confirm('Delete this task?')) return
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' })
      if (res.status === 404) return alert('Task not found')
      if (!res.ok && res.status !== 204) throw new Error('Failed to delete')
      setTasks(prev => prev.filter(t => t.id !== id))
    } catch (err) {
      console.error(err)
      alert('Could not delete task')
    }
  }

  return (
    <div className="card">
      <h1 className="title">Todos</h1>
      <form onSubmit={addTask} className="input-row">
        <input
          className="task-input"
          placeholder="Add a new task"
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <button className="add-btn" type="submit">Add</button>
      </form>

      <ul className="task-list">
        {loading && <li className="empty">Loading…</li>}
        {!loading && tasks.length === 0 && <li className="empty">No tasks yet</li>}
        {tasks.map(task => (
          <li key={task.id} className={`task ${task.done ? 'done' : ''}`}>
            <label className="task-left">
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggleDone(task.id)}
              />
              <span className="task-text">{task.text}</span>
            </label>
            <button className="delete-btn" onClick={() => deleteTask(task.id)}>×</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
