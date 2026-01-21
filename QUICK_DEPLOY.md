# 🚀 Quick Render Deployment Guide

## Step 1: Push to GitHub

```bash
git add .
git commit -m "Ready for Render deployment"
git push origin main
```

## Step 2: Get Upstash Redis (Free)

1. Go to https://upstash.com
2. Sign up (free)
3. Create Redis database
4. Copy:
   - **REST URL**: `https://your-db.upstash.io`
   - **REST Token**: `your-token-here`

## Step 3: Deploy on Render

### Option A: Using render.yaml (Easiest) ⭐

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Blueprint"**
3. Connect your GitHub repository
4. Render will auto-detect `render.yaml`
5. **Add Environment Variables**:
   - For `connect-four-backend`:
     - `UPSTASH_REDIS_REST_URL`: Your Upstash URL
     - `UPSTASH_REDIS_REST_TOKEN`: Your Upstash Token
   - For `connect-four-analytics-consumer`:
     - `UPSTASH_REDIS_REST_URL`: Your Upstash URL
     - `UPSTASH_REDIS_REST_TOKEN`: Your Upstash Token
6. Click **"Apply"** - Done! 🎉

### Option B: Manual Setup

See `DEPLOY_RENDER.md` for detailed manual steps.

## Step 4: Update Frontend URLs

After backend deploys:
1. Copy backend URL (e.g., `https://connect-four-backend.onrender.com`)
2. Go to frontend service → Environment
3. Update:
   - `VITE_SOCKET_URL`: `https://connect-four-backend.onrender.com`
   - `VITE_API_URL`: `https://connect-four-backend.onrender.com`
4. Frontend auto-redeploys

## ✅ Done!

Your game is live:
- **Frontend**: `https://connect-four-frontend.onrender.com`
- **Backend**: `https://connect-four-backend.onrender.com`

## 📝 Important Notes

- **Free Tier**: Services spin down after 15 min (first request takes ~30s)
- **WebSocket**: Works automatically (Socket.io handles wss://)
- **Database**: Auto-creates schema on first connection
- **CORS**: Configured automatically

## 🐛 Troubleshooting

- Check logs in Render dashboard
- Verify environment variables are set
- Wait 1-2 minutes for services to be ready

For detailed guide, see `DEPLOY_RENDER.md`

