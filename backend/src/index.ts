import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import * as dotenv from 'dotenv';
import { initializeDatabase } from './database/db';
import { initializeRedisProducer } from './redis/producer';
import { initializeWebSocket } from './websocket/socketHandler';
import leaderboardRouter from './routes/leaderboard';

dotenv.config();

const app = express();
const server = createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/leaderboard', leaderboardRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize WebSocket
const io = initializeWebSocket(server);

// Bot moves are handled in the WebSocket handler

// Render sets PORT automatically, fallback to 3000 for local
const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Initialize database
    await initializeDatabase();
    console.log('Database initialized');

    // Initialize Redis Streams producer (Kafka-compatible event streaming)
    await initializeRedisProducer();
    console.log('Redis Streams producer initialized');

    // Start server
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    process.exit(0);
  });
});

