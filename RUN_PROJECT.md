# Project Run करने के Steps

## ⚠️ Important: Docker Desktop चलना चाहिए

1. **Docker Desktop Start करें**
   - Windows Start Menu से "Docker Desktop" खोलें
   - Wait करें जब तक Docker icon system tray में green न हो जाए

2. **Project Run करें**

### Option 1: Docker Compose (Recommended)
```bash
docker-compose up --build
```

### Option 2: Background में Run करें
```bash
docker-compose up -d --build
```

### Option 3: Step by Step
```bash
# 1. Services start करें
docker-compose up -d

# 2. Logs देखें
docker-compose logs -f

# 3. Status check करें
docker-compose ps
```

## 🌐 Access करें

Services start होने के बाद (2-3 minutes wait करें):

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Leaderboard**: http://localhost:3000/leaderboard
- **Health Check**: http://localhost:3000/health

## 🔍 Services Check करें

```bash
# All services status
docker-compose ps

# Specific service logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs postgres
docker-compose logs kafka-consumer

# All logs
docker-compose logs -f
```

## ⏱️ Startup Time

- PostgreSQL: ~10-15 seconds
- Kafka + Zookeeper: ~30-60 seconds
- Backend: ~5-10 seconds
- Frontend: ~5-10 seconds
- **Total: ~1-2 minutes**

## 🛑 Stop करने के लिए

```bash
# Stop services
docker-compose stop

# Stop और remove containers
docker-compose down

# Stop, remove containers और volumes (data delete हो जाएगा)
docker-compose down -v
```

## 🐛 Troubleshooting

### Docker Desktop नहीं चल रहा
- Docker Desktop start करें
- System tray में Docker icon check करें

### Port already in use
```bash
# Port check करें
netstat -ano | findstr :3000
netstat -ano | findstr :5173
netstat -ano | findstr :5432

# अगर port use हो रहा है, तो docker-compose.yml में port change करें
```

### Services health check fail
```bash
# Logs देखें
docker-compose logs

# Specific service restart करें
docker-compose restart backend
```

### Database connection error
- Wait करें PostgreSQL healthy होने के लिए
- Check करें: `docker-compose ps` में postgres "healthy" दिखना चाहिए

## ✅ Success Indicators

जब सब कुछ ठीक से चल रहा होगा:

1. `docker-compose ps` में सभी services "Up" दिखेंगी
2. Frontend http://localhost:5173 पर खुलेगा
3. Backend http://localhost:3000/health पर `{"status":"ok"}` दिखेगा
4. Browser console में कोई WebSocket errors नहीं होंगे

