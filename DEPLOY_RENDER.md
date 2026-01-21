# Deploy to Render - Step by Step Guide

## 🚀 Render Deployment Instructions

### Prerequisites
1. GitHub account with code pushed
2. Render account (free tier available)
3. Upstash Redis account (free tier)

### Step 1: Push Code to GitHub

```bash
# Initialize git if not already done
git init
git add .
git commit -m "Initial commit - Connect Four game"

# Create GitHub repository and push
git remote add origin https://github.com/YOUR_USERNAME/connect-four.git
git push -u origin main
```

### Step 2: Setup Upstash Redis

1. Go to https://upstash.com
2. Create free account
3. Create Redis database
4. Copy:
   - REST URL: `https://your-db.upstash.io`
   - REST Token: `your-token-here`

### Step 3: Deploy on Render

#### Option A: Using render.yaml (Recommended)

1. **Go to Render Dashboard**: https://dashboard.render.com
2. **New → Blueprint**: Connect your GitHub repo
3. **Select `render.yaml`**: Render will auto-detect it
4. **Add Environment Variables**:
   - For `connect-four-backend`:
     - `UPSTASH_REDIS_REST_URL`: Your Upstash Redis URL
     - `UPSTASH_REDIS_REST_TOKEN`: Your Upstash Redis Token
   - For `connect-four-analytics-consumer`:
     - `UPSTASH_REDIS_REST_URL`: Your Upstash Redis URL
     - `UPSTASH_REDIS_REST_TOKEN`: Your Upstash Redis Token
5. **Deploy**: Render will create all services automatically

#### Option B: Manual Setup

##### 3.1 Create PostgreSQL Database

1. **New → PostgreSQL**
2. **Name**: `connect-four-db`
3. **Database**: `connectfour`
4. **User**: `postgres`
5. **Plan**: Free
6. **Create Database**
7. **Note**: Internal Database URL (will be used in backend)

##### 3.2 Deploy Backend

1. **New → Web Service**
2. **Connect GitHub repo**
3. **Settings**:
   - **Name**: `connect-four-backend`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./backend/Dockerfile`
   - **Docker Context**: `./backend`
   - **Build Command**: (leave empty - Docker handles it)
   - **Start Command**: (leave empty - Docker handles it)
4. **Environment Variables**:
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
5. **Create Web Service**

##### 3.3 Deploy Frontend

1. **New → Web Service**
2. **Connect GitHub repo**
3. **Settings**:
   - **Name**: `connect-four-frontend`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./frontend/Dockerfile`
   - **Docker Context**: `./frontend`
4. **Environment Variables**:
   ```
   VITE_SOCKET_URL=https://connect-four-backend.onrender.com
   VITE_API_URL=https://connect-four-backend.onrender.com
   ```
5. **Create Web Service**

##### 3.4 Deploy Analytics Consumer

1. **New → Background Worker**
2. **Connect GitHub repo**
3. **Settings**:
   - **Name**: `connect-four-analytics-consumer`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./kafka-consumer/Dockerfile`
   - **Docker Context**: `./kafka-consumer`
4. **Environment Variables**:
   ```
   UPSTASH_REDIS_REST_URL=<your-upstash-url>
   UPSTASH_REDIS_REST_TOKEN=<your-upstash-token>
   ```
5. **Create Background Worker**

### Step 4: Update Frontend URLs

After backend deploys, update frontend environment variables:
- `VITE_SOCKET_URL`: Your backend URL (e.g., `https://connect-four-backend.onrender.com`)
- `VITE_API_URL`: Your backend URL

**Important**: Frontend needs to be rebuilt after backend URL is known.

### Step 5: Initialize Database

After backend is deployed, the database schema will be auto-created on first connection.

### Step 6: Test Deployment

1. **Frontend URL**: `https://connect-four-frontend.onrender.com`
2. **Backend Health**: `https://connect-four-backend.onrender.com/health`
3. **Leaderboard**: `https://connect-four-backend.onrender.com/leaderboard`

## 🔧 Render-Specific Configurations

### Backend Dockerfile (Production)

The backend Dockerfile is already production-ready. It:
- Builds TypeScript
- Runs `npm start` (production mode)
- Exposes port 3000

### Frontend Dockerfile (Production)

The frontend Dockerfile:
- Builds React app with Vite
- Serves with Nginx
- Exposes port 80

### Environment Variables

**Backend**:
- `PORT`: Render sets this automatically (use `process.env.PORT`)
- `FRONTEND_URL`: Frontend service URL
- `DB_*`: From Render PostgreSQL database
- `UPSTASH_REDIS_*`: From Upstash dashboard

**Frontend**:
- `VITE_SOCKET_URL`: Backend WebSocket URL
- `VITE_API_URL`: Backend REST API URL

## ⚠️ Important Notes

1. **Free Tier Limitations**:
   - Services spin down after 15 minutes of inactivity
   - First request after spin-down takes ~30 seconds
   - Database has connection limits

2. **WebSocket on Render**:
   - Render supports WebSockets
   - Use HTTPS URLs for WebSocket connections
   - Format: `wss://your-backend.onrender.com`

3. **CORS**:
   - Backend CORS is configured for frontend URL
   - Update `FRONTEND_URL` in backend env vars

4. **Database**:
   - Render PostgreSQL is persistent
   - Schema auto-creates on first connection
   - Connection pooling is handled automatically

5. **Redis Streams**:
   - Using Upstash Redis (cloud)
   - No local Redis needed
   - Free tier available

## 🐛 Troubleshooting

### Backend not starting
- Check logs: Render Dashboard → Service → Logs
- Verify environment variables
- Check database connection

### Frontend can't connect
- Verify `VITE_SOCKET_URL` and `VITE_API_URL`
- Check backend CORS settings
- Ensure backend is running

### Database connection errors
- Verify database credentials
- Check database is created
- Wait for database to be ready

### Redis connection errors
- Verify Upstash credentials
- Check Redis database is active
- Test connection from Upstash dashboard

## 📝 Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Upstash Redis created and credentials saved
- [ ] Render account created
- [ ] PostgreSQL database created on Render
- [ ] Backend service deployed
- [ ] Frontend service deployed
- [ ] Analytics consumer deployed
- [ ] Environment variables set
- [ ] Frontend URLs updated with backend URL
- [ ] Services tested and working
- [ ] Database schema initialized
- [ ] Game playable end-to-end

## 🎉 After Deployment

Your game will be live at:
- **Frontend**: `https://connect-four-frontend.onrender.com`
- **Backend API**: `https://connect-four-backend.onrender.com`
- **Health Check**: `https://connect-four-backend.onrender.com/health`
- **Leaderboard**: `https://connect-four-backend.onrender.com/leaderboard`

Enjoy your deployed Connect Four game! 🎮

