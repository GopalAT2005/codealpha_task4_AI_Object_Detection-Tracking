# Frontend — VisionTrack AI

React (Vite) + Tailwind CSS single-page app for the AI Object Detection & Tracking dashboard.

## Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

App runs at http://localhost:5173 and expects the backend at the URL set in `VITE_API_BASE_URL` (default `http://localhost:8000`).

## Build

```bash
npm run build
npm run preview
```
