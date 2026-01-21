# Quick Render Deployment Guide

## 🚀 Fast Deployment Steps

### 1. Push to GitHub
```bash
git add .
git commit -m "Ready for Render deployment"
git push origin main
```

### 2. Deploy on Render

#### Method 1: Using render.yaml (Easiest)

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Blueprint"**
3. Connect your GitHub repository
4. Render will detect `render.yaml`
5. **Add Environment Variables**:
   - `UPSTASH_REDIS_REST_URL` (for backend & consumer)
   - `UPSTASH_REDIS_REST_TOKEN` (for backend & consumer)
6. Click **"Apply"** - Render creates everything automatically!

#### Method 2: Manual (Step by Step)

**Step 1: Create Database**
- New → PostgreSQL
- Name: `connect-four-db`
- Plan: Free
- Create

**Step 2: Deploy Backend**
- New → Web Service
- Connect repo
- Settings:
  - Name: `connect-four-backend`
  - Environment: **Docker**
  - Dockerfile Path: `./backend/Dockerfile`
  - Docker Context: `./backend`
- Environment Variables:
  ```
  PORT=3000
  NODE_ENV=production
  FRONTEND_URL=https://connect-four-frontend.onrender.com
  DB_HOST=<from database>
  DB_PORT=5432
  DB_NAME=connectfour
  DB_USER=postgres
  DB_PASSWORD=<from database>
  UPSTASH_REDIS_REST_URL=<your-upstash-url>
  UPSTASH_REDIS_REST_TOKEN=<your-upstash-token>
  ```
- Create

**Step 3: Deploy Frontend**
- New → Web Service
- Connect repo
- Settings:
  - Name: `connect-four-frontend`
  - Environment: **Docker**
  - Dockerfile Path: `./frontend/Dockerfile`
  - Docker Context: `./frontend`
- Environment Variables:
  ```
  VITE_SOCKET_URL=https://connect-four-backend.onrender.com
  VITE_API_URL=https://connect-four-backend.onrender.com
  ```
- Create

**Step 4: Deploy Analytics Consumer**
- New → Background Worker
- Connect repo
- Settings:
  - Name: `connect-four-analytics-consumer`
  - Environment: **Docker**
  - Dockerfile Path: `./kafka-consumer/Dockerfile`
  - Docker Context: `./kafka-consumer`
- Environment Variables:
  ```
  UPSTASH_REDIS_REST_URL=<your-upstash-url>
  UPSTASH_REDIS_REST_TOKEN=<your-upstash-token>
  ```
- Create

### 3. Get Upstash Redis (Free)

1. Go to https://upstash.com
2. Sign up (free)
3. Create Redis database
4. Copy REST URL and Token
5. Add to Render environment variables

### 4. Update URLs

After backend deploys:
1. Copy backend URL (e.g., `https://connect-four-backend.onrender.com`)
2. Update frontend env vars:
   - `VITE_SOCKET_URL`: `https://connect-four-backend.onrender.com`
   - `VITE_API_URL`: `https://connect-four-backend.onrender.com`
3. Frontend will auto-redeploy

## ✅ Done!

Your game is live at:
- **Frontend**: `https://connect-four-frontend.onrender.com`
- **Backend**: `https://connect-four-backend.onrender.com/health`

## 📝 Important Notes

1. **Free Tier**: Services spin down after 15 min inactivity (first request takes ~30s)
2. **WebSocket**: Use `wss://` (secure WebSocket) on Render
3. **Database**: Auto-creates schema on first connection
4. **CORS**: Backend allows frontend URL automatically

## 🐛 Troubleshooting

- **Backend not starting**: Check logs in Render dashboard
- **Frontend can't connect**: Verify backend URL in env vars
- **Database errors**: Wait for database to be ready (takes 1-2 min)

For detailed guide, see `DEPLOY_RENDER.md`

