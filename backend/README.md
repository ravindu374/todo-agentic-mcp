# Todo Backend

Express backend for the todo app.

Run locally:

```bash
cd backend
npm install
npm run dev
```

The server will listen on `PORT` (default `4000`). Configure `CORS_ORIGIN` if frontend is served from a different origin.

API endpoints:
- `GET /api/todos`
- `POST /api/todos` { text }
- `PUT /api/todos/:id` { text?, done? }
- `DELETE /api/todos/:id`
