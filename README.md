# 🕵️ SIGINT | Online Presence Tracker (Phase 2)

A real-time "Spy Movie" inspired surveillance system that monitors user presence and triggers instant notifications when targets come online. Built with a high-performance **NestJS** backend and a modern **Vite** dashboard.

---

## ⚡ Features
- **Real-time Surveillance**: Instant detection of user login/logout via WebSockets.
- **Target Watch System**: Subscribe to specific user IDs and get priority alerts when they become active.
- **Mock Redis Integration**: Uses `ioredis-mock` for lightweight, zero-dependency local development.
- **Modern Dashboard**: High-performance Vite SPA with a dark-mode, glassmorphism "Spy" aesthetic.
- **CLI Proxy**: Simulate target behavior using the provided TypeScript test script.

## 🏗️ Architecture
The system uses a **Single Reusable Gateway** architecture:
- **Backend (Port 3000)**: NestJS server handling all Socket.IO connections and state management.
- **Frontend (Port 5173)**: Standalone Vite application for the intelligence dashboard.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- npm

### 2. Launch the Backend
In the root directory:
```bash
npm install
npm run start:dev
```

### 3. Launch the Intelligence Dashboard
In a new terminal:
```bash
cd tracker-ui
npm install
npm run dev
```

### 4. Run the Surveillance Demo
To simulate a target phone turning on and triggering an alert:
```bash
npx ts-node test-presence.ts
```

---

## 🧠 Educational: How it Works (The "SIGINT" Logic)

This project was built to explore how "spy-style" presence detection works in modern software (think WhatsApp's "Online" status).

### 1. The "Ping" vs. Heartbeat
In movies, a hacker "pings" a number. Realistically, we use **Heartbeats**:
- Every few seconds, an active client sends a small `heartbeat` signal to the server.
- The server stores this in **Redis** with a short **TTL (Time To Live)** (e.g., 30 seconds).
- If the client stops sending beats (closed tab, power off), the key expires, and the user is considered **OFFLINE**.

### 2. The Watcher Pattern
How does a Spy get a notification the *instant* someone turns on their phone?
- The **Watcher Service** maintains a list of "who is watching who."
- When a user connects and sends their first heartbeat, the server checks: *"Is anyone watching this ID?"*
- If yes, a targeted WebSocket event is fired **only** to the watching agents.

### 3. Architecture Evolution
We evolved this project from a monolith to a **Separated Infrastructure**:
- **Why?** To separate the high-compute UI (Vite) from the persistent state logic (NestJS).
- **Single Gateway**: Consolidating presence and watching into one `AppGateway` ensures a clean, single-pipe communication for all intelligence data.

---

## 🛠️ Tech Stack
- **Backend**: [NestJS](https://nestjs.com/) + [Socket.IO](https://socket.io/)
- **Database**: [Redis](https://redis.io/) (Mocked via `ioredis-mock`)
- **Frontend**: [Vite](https://vitejs.dev/) + Vanilla JavaScript
- **Styling**: Modern CSS with Glassmorphism & Cyberpunk accents

## 📜 License
MIT
