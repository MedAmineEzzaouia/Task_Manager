# Task Manager (Envision Circle)

A full-stack task manager with project-based Kanban boards. Users can register, log in, and manage their own projects and tasks across To Do, In Progress, and Done lanes.

## Features

- Authentication with per-user data isolation
- Project CRUD (name + optional description)
- Kanban board with drag-and-drop task movement
- Task CRUD with status and ordering
- Clean, responsive UI

## Tech Stack

- Frontend: Next.js (TypeScript), Tailwind CSS, shadcn/ui, @dnd-kit
- Backend: .NET 8 Web API, Entity Framework Core (SQLite), JWT auth via HttpOnly cookie
- Database: SQLite (local file)

## Local Development

### Prerequisites

- Node.js 18+ and npm
- .NET SDK 8

### Backend

```bash
cd backend
dotnet run
```

The API listens on the URL shown in the console (default http://localhost:5204). The SQLite database file is created on first run.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on http://localhost:3000.

If needed, set the API URL in `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5204
```

## Project Structure

- `/frontend` - Next.js UI
- `/backend` - .NET 8 Web API

## Notes

- Update `backend/appsettings.json` (`Jwt:Key`) for production.
- If a build fails due to a locked backend binary, stop the running backend process and retry.
