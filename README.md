# yt-dlp-api

A minimal Node.js API that wraps `yt-dlp` to extract YouTube audio stream URLs.  
Built specifically to power the `DownloadService.ts` in your React Native music app.

---

## How it works

```
React Native App
      │
      │  POST /info  { url: "https://youtube.com/watch?v=..." }
      ▼
  This API (Node.js on Render)
      │
      │  spawns yt-dlp (Python CLI)
      ▼
  yt-dlp extracts audio stream URL from YouTube
      │
      │  returns { title, artist, streamUrl, artwork, duration }
      ▼
  React Native App downloads the MP3 directly using RNFS
```

No audio is stored on the server — it only extracts the URL.

---

## Local Development

### Prerequisites
- Node.js 18+
- Python 3 + pip

### Steps

```bash
# 1. Clone / enter the project
cd yt-dlp-api

# 2. Install Node dependencies
npm install

# 3. Install yt-dlp
pip install yt-dlp

# 4. Start the dev server (auto-restarts on file changes)
npm run dev

# Server runs at http://localhost:3000
```

### Test it locally

```bash
curl -X POST http://localhost:3000/info \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ"}'
```

You should get back:
```json
{
  "title": "Rick Astley - Never Gonna Give You Up",
  "artist": "Rick Astley",
  "streamUrl": "https://...(long signed YouTube URL)...",
  "artwork": "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  "duration": 213
}
```

---

## 🚀 Deploy to Render (Free)

> Render gives you a free web service. It sleeps after 15 min of inactivity  
> (first request after sleep takes ~30s). Upgrade to Starter $7/mo for always-on.

### Step 1 — Push to GitHub

```bash
# In the yt-dlp-api folder
git init
git add .
git commit -m "initial commit"

# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/yt-dlp-api.git
git push -u origin main
```

### Step 2 — Create a Render account

Go to [render.com](https://render.com) → Sign up (free, no credit card needed).

### Step 3 — Create a new Web Service

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub account → select the `yt-dlp-api` repo
3. Render will auto-detect `render.yaml` — review the settings:
   - **Name:** `yt-dlp-api` (or anything you like)
   - **Runtime:** Node
   - **Build Command:** `bash build.sh`
   - **Start Command:** `npm start`
   - **Plan:** Free
4. Click **"Create Web Service"**

### Step 4 — Wait for deployment

Render will:
1. Install Node dependencies (`npm install`)
2. Install `yt-dlp` via pip (`bash build.sh`)
3. Start the server

Takes about 2–3 minutes. You'll see a green **"Live"** status.

### Step 5 — Copy your URL

You'll get a URL like:  
`https://yt-dlp-api-xxxx.onrender.com`

---

## Connect to your React Native App

In your `DownloadService.ts`, update one line:

```typescript
// Before (placeholder)
const BACKEND_URL = process.env.YT_DLP_API_URL ?? 'https://your-yt-dlp-api.example.com';

// After — paste your Render URL
const BACKEND_URL = 'https://yt-dlp-api-xxxx.onrender.com';
```

That's it. Your app will now call `POST /info` and get back audio stream URLs.

---

## API Reference

### `GET /health`
Health check — used by Render to verify the service is running.

**Response:**
```json
{ "status": "ok", "timestamp": "2025-01-01T00:00:00.000Z" }
```

---

### `POST /info`
Extract audio info from a YouTube URL.

**Request body:**
```json
{ "url": "https://www.youtube.com/watch?v=VIDEO_ID" }
```

**Success response `200`:**
```json
{
  "title": "Song Title",
  "artist": "Artist Name",
  "streamUrl": "https://...direct-audio-url...",
  "artwork": "https://...thumbnail...",
  "duration": 213
}
```

**Error response `400/500`:**
```json
{ "error": "Human-readable error message" }
```

---

## Rate Limiting

The API limits each IP to **100 requests per 15 minutes** to prevent abuse.  
Adjust in `src/index.js` if needed.

---

## Keeping yt-dlp Updated

YouTube changes frequently. If downloads stop working, yt-dlp needs updating.  
On Render, just trigger a manual redeploy — `build.sh` always installs the latest version.

Or add a weekly auto-deploy in Render Dashboard → Settings → "Auto-Deploy".

---

## Project Structure

```
yt-dlp-api/
├── src/
│   ├── index.js                 # Express app entry point
│   ├── routes/
│   │   ├── info.js              # POST /info route
│   │   └── health.js            # GET /health route
│   ├── services/
│   │   └── ytdlp.js             # yt-dlp spawn + output parsing
│   ├── middleware/
│   │   └── errorHandler.js      # Global error handler
│   └── utils/
│       ├── findYtDlp.js         # Locates yt-dlp binary
│       └── validate.js          # YouTube URL validator
├── build.sh                     # Render build script (installs yt-dlp)
├── render.yaml                  # Render deployment config
├── package.json
└── README.md
```
