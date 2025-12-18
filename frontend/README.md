# Todo Frontend

This is a minimal Vite + React frontend for the todo app.

Run frontend locally:

```bash
cd frontend
npm install
npm run dev
```

Run backend (example):

```bash
cd backend
npm install
# run the server on port 3001 if desired
PORT=3001 npm run dev
```

The frontend calls the backend at `http://localhost:3001/api/todos` by default.

Features:
- Add tasks
- Mark tasks complete
- Delete tasks
- Persists to `localStorage`
