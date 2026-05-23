# Stream Wave

Async demo pipeline for video processing with a frontend + backend + worker architecture.

## Stack
- Frontend: static HTML polling a REST API.
- Backend: Node.js + Express + Multer for uploads.
- Queue/Worker: Bull + Redis.
- Media processing: FFmpeg (via fluent-ffmpeg).
- Deployment: Docker Compose.

## Run
```bash
cd stream-wave
docker compose up --build
```

Then open:
- Frontend: http://localhost:8080
- API: http://localhost:4000/api/jobs/:id

## API
- `POST /api/jobs` (multipart form field `video`) -> `{ jobId }`
- `GET /api/jobs/:id` -> job status/progress
- `GET /api/jobs/:id/download` -> final processed video when complete

## Pipeline steps (9)
1. upload-ingest
2. transcribe (simulated)
3. translate (simulated)
4. voiceover-generation (simulated audio file)
5. audio-mix (ffmpeg)
6. subtitle-render (fake SRT)
7. quality-check (simulated)
8. packaging (simulated)
9. subtitle-burn (ffmpeg)

## Notes
AI tasks are simulated but use real file I/O and FFmpeg operations, so replacing step implementations with real external APIs is minimal.
