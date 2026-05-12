# SyncBoard - Real-time Collaborative Kanban

A full-stack, real-time collaborative Kanban board using React, Node.js, and Socket.io. Built with optimistic UI updates and live presence tracking.

## Features
- 3 fixed columns: To Do, In Progress, Done
- Add, drag, drop, and delete task cards
- Real-time syncing across all connected clients via WebSockets
- Live presence indicators (see who is connected and who is dragging which card)
- Clean dark-mode UI with custom CSS (no UI libraries)

## Tech Stack
- **Frontend**: React.js, CSS (Vanilla), Socket.io-client, Vite
- **Backend**: Node.js, Express.js, Socket.io
- **Data Storage**: In-memory server state

## How to run locally

### 1. Start the Backend Server
```bash
cd server
npm install
node server.js
```
The backend will run on `http://localhost:5000`.

### 2. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
The frontend will typically run on `http://localhost:5173`. Open the link provided in your terminal.

## Why I built this
Built to demonstrate real-time collaborative UI with WebSocket state sync, optimistic updates, and live presence indicators — core concepts used in production tools like Trello and Rippling's internal platform.
