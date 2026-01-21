# Quick Setup Guide

## Prerequisites
- Docker and Docker Compose installed
- Ports 3000, 5173, 5432, 9092, 2181 available

## Steps

1. **Start all services**:
   ```bash
   docker-compose up --build
   ```

2. **Wait for services to be healthy** (check with `docker-compose ps`)

3. **Access the application**:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3000
   - Leaderboard API: http://localhost:3000/leaderboard

4. **Play the game**:
   - Enter a username
   - Wait 10 seconds (or open another tab for PvP)
   - Play against the bot
   - Make moves by clicking column buttons

5. **View analytics**:
   - Check Kafka consumer logs: `docker-compose logs kafka-consumer`
   - View leaderboard in the UI

## Troubleshooting

- **Services not starting**: Check `docker-compose logs [service-name]`
- **Database errors**: Wait for PostgreSQL to be healthy
- **Kafka errors**: Wait for Kafka to be healthy (may take 30-60 seconds)
- **WebSocket connection issues**: Verify backend is running on port 3000

## Manual Service Start (if needed)

If you prefer to run services manually:

1. **Start PostgreSQL**:
   ```bash
   docker run -d --name postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=connectfour -p 5432:5432 postgres:15-alpine
   ```

2. **Start Kafka + Zookeeper**:
   ```bash
   docker-compose up zookeeper kafka
   ```

3. **Start Backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. **Start Kafka Consumer**:
   ```bash
   cd kafka-consumer
   npm install
   npm run dev
   ```

5. **Start Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```



