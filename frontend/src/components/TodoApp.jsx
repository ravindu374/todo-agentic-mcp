import React, { useEffect, useState } from 'react'

const API_BASE = 'http://localhost:3001/api/todos'

export default function TodoApp() {
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [error, setError] = useState('')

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
    setError('')
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: t, scheduled_date: scheduledDate || null })
      })
      if (!res.ok) throw new Error('Failed to create')
      const created = await res.json()
      setTasks(prev => [created, ...prev])
      setText('')
      setScheduledDate('')
    } catch (err) {
      console.error(err)
      setError('Could not add task')
    }
  }

  async function toggleDone(id) {
    const task = tasks.find(t => t.id === id)
    if (!task) return
    setError('')
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed })
      })
      if (!res.ok) throw new Error('Failed to update')
      const updated = await res.json()
      setTasks(prev => prev.map(t => (t.id === id ? updated : t)))
    } catch (err) {
      console.error(err)
      setError('Could not update task')
    }
  }

  async function deleteTask(id) {
    setDeleteConfirm(id)
  }

  async function confirmDelete() {
    if (!deleteConfirm) return
    try {
      const res = await fetch(`${API_BASE}/${deleteConfirm}`, { method: 'DELETE' })
      if (res.status === 404) {
        setError('Task not found')
        return
      }
      if (!res.ok && res.status !== 204) throw new Error('Failed to delete')
      setTasks(prev => prev.filter(t => t.id !== deleteConfirm))
      setDeleteConfirm(null)
      setError('')
    } catch (err) {
      console.error(err)
      setError('Could not delete task')
    }
  }

  const completedCount = tasks.filter(t => t.completed).length
  const activeCount = tasks.length - completedCount

  return (
    <>
      <div className="card">
        <div className="header">
          <h1 className="title">My Tasks</h1>
          <p className="subtitle">{activeCount} active · {completedCount} done</p>
        </div>

        {error && (
          <div style={{
            color: 'var(--danger)',
            fontSize: '14px',
            marginBottom: '16px',
            padding: '10px 12px',
            background: 'rgba(239,68,68,0.1)',
            borderRadius: '8px',
            border: '1px solid rgba(239,68,68,0.2)'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={addTask} className="input-row">
          <div className="input-row-main">
            <input
              className="task-input"
              placeholder="Add a new task..."
              value={text}
              onChange={e => { setText(e.target.value); if (error) setError('') }}
            />
            <input
              type="date"
              className="task-date"
              value={scheduledDate}
              onChange={e => setScheduledDate(e.target.value)}
              title="Schedule task for a date"
            />
            <button className="add-btn" type="submit" disabled={!text.trim()}>Add</button>
          </div>
        </form>

        {loading && (
          <div className="empty">
            <div className="empty-icon">⏳</div>
            Loading tasks...
          </div>
        )}
        {!loading && tasks.length === 0 && (
          <div className="empty">
            <div className="empty-icon">✨</div>
            No tasks yet. Add one to get started!
          </div>
        )}
        {!loading && tasks.length > 0 && (
          <>
            <div className="task-list-header">
              <span className="task-count">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</span>
            </div>
            <ul className="task-list">
              {tasks.map(task => (
                <li key={task.id} className={`task ${task.completed ? 'done' : ''}`}>
                  <label className="task-left">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={Boolean(task.completed)}
                      onChange={() => toggleDone(task.id)}
                      aria-label="Toggle task completion"
                    />
                    <div>
                      <span className="task-text">{task.text}</span>
                      <div className="task-meta">
                        {task.scheduled_date && (
                          <span className="task-date-badge">
                            📅 {new Date(task.scheduled_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                        {task.created_at && (
                          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                            Created {new Date(task.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                    </div>
                  </label>
                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task.id)}
                    title="Delete task"
                    aria-label="Delete task"
                  >
                    🗑️
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {deleteConfirm && (
        <div
          className="modal-overlay"
          onClick={() => setDeleteConfirm(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title" id="delete-modal-title">Delete Task?</h3>
            <p style={{
              margin: '0 0 20px 0',
              color: 'var(--muted)',
              fontSize: '14px'
            }}>
              This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
