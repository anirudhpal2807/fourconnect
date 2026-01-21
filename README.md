# Connect Four - Real-Time Multiplayer Game

A production-quality real-time multiplayer Connect Four game built with Node.js, React, WebSockets, PostgreSQL, and Redis Streams (Kafka-compatible event streaming).

## 🏗️ Architecture

### System Components

1. **Backend Service** (Node.js + Express + Socket.io)
   - REST API for leaderboard
   - WebSocket server for real-time gameplay
   - Game engine with pure logic functions
   - Competitive bot AI
   - Matchmaking system
   - In-memory game state management
   - PostgreSQL integration for persistence
   - Redis Streams producer for analytics (Kafka-compatible)

2. **Frontend** (React + Vite)
   - WebSocket client for real-time communication
   - Interactive 7x6 game board
   - Turn indicators and game status
   - Leaderboard view
   - Automatic reconnection handling

3. **Analytics Consumer Service**
   - Separate Node.js service
   - Consumes all game events from Redis Streams
   - Calculates analytics metrics
   - Logs statistics
   - Uses Redis Streams (Kafka-compatible event streaming)

4. **Infrastructure**
   - PostgreSQL for data persistence
   - Redis Streams (Upstash Redis) for event streaming (Kafka-compatible)
   - Docker Compose for orchestration

## 🎮 Features

### Core Gameplay
- **7x6 Board**: Standard Connect Four grid
- **Real-time Multiplayer**: Turn-based gameplay via WebSockets
- **Win Detection**: Horizontal, vertical, and diagonal wins
- **Draw Detection**: Full board detection

### Matchmaking
- Username-based matchmaking
- 10-second timeout → starts game with competitive bot
- Supports Player vs Player and Player vs Bot

### Competitive Bot AI
The bot is **NOT random**. It implements a strategic AI:
1. **Win Check**: If bot can win in 1 move → plays it
2. **Block Check**: If opponent can win next move → blocks it
3. **Center Preference**: Prefers center columns (3, 4, 2, 5, 1, 6, 0)
4. **Setup Plays**: Tries to create 3-in-a-row opportunities
5. **Valid Moves Only**: Always checks column availability

### Disconnect & Reconnect
- 30-second reconnection window
- Restore game using username or gameId
- Automatic forfeit if not reconnected
- `GAME_FORFEITED` event emission

### Game State Management
- Active games stored in-memory (Map)
- Completed games persisted to PostgreSQL
- Stores: players, winner, duration, timestamp, moves count

### Leaderboard
- Tracks wins per user
- REST API: `GET /leaderboard`
- Displayed on frontend

### Event Streaming Analytics (Redis Streams - Kafka-compatible)
**Producer Events**:
- `GAME_STARTED`: Game begins
- `MOVE_PLAYED`: Move executed
- `GAME_FINISHED`: Game ends
- `PLAYER_DISCONNECTED`: Player disconnects
- `PLAYER_RECONNECTED`: Player reconnects

**Consumer Metrics**:
- Average game duration
- Most frequent winners
- Games per hour/day
- Per-user statistics (wins, games, moves)
- Disconnect/reconnect statistics

## 📁 Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── bot/
│   │   │   └── botAI.ts          # Competitive bot logic
│   │   ├── database/
│   │   │   ├── db.ts             # PostgreSQL operations
│   │   │   └── schema.sql        # Database schema
│   │   ├── game/
│   │   │   ├── gameLogic.ts      # Pure game logic
│   │   │   └── gameManager.ts    # Game state management
│   │   ├── kafka/
│   │   │   └── producer.ts       # Kafka event producer
│   │   ├── routes/
│   │   │   └── leaderboard.ts    # Leaderboard API
│   │   ├── types/
│   │   │   └── game.ts           # TypeScript types
│   │   ├── websocket/
│   │   │   └── socketHandler.ts  # WebSocket event handling
│   │   └── index.ts              # Express server entry
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── GameBoard.tsx     # Game board UI
│   │   │   └── Leaderboard.tsx   # Leaderboard UI
│   │   ├── hooks/
│   │   │   └── useWebSocket.ts   # WebSocket hook
│   │   ├── types/
│   │   │   └── game.ts           # TypeScript types
│   │   ├── App.tsx               # Main app component
│   │   └── main.tsx              # React entry
│   ├── Dockerfile
│   └── package.json
├── kafka-consumer/
│   ├── src/
│   │   ├── analytics/
│   │   │   └── metrics.ts        # Analytics calculations
│   │   ├── types/
│   │   │   └── events.ts         # Event types
│   │   └── index.ts              # Consumer entry
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🚀 Setup & Run

### Prerequisites
- Docker and Docker Compose
- Node.js 20+ (for local development)

### Quick Start with Docker

1. **Clone and navigate to the project**:
   ```bash
   cd emitrr
   ```

2. **Start all services**:
   ```bash
   docker-compose up --build
   ```

3. **Access the application**:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - Leaderboard: http://localhost:3000/leaderboard

### Local Development

#### Backend
```bash
cd backend
npm install
npm run dev
```

Set environment variables (create `.env`):
```
PORT=3000
FRONTEND_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=5432
DB_NAME=connectfour
DB_USER=postgres
DB_PASSWORD=postgres
KAFKA_BROKER=localhost:9092
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

Create `.env`:
```
VITE_SOCKET_URL=http://localhost:3000
VITE_API_URL=http://localhost:3000
```

#### Kafka Consumer
```bash
cd kafka-consumer
npm install
npm run dev
```

Create `.env`:
```
KAFKA_BROKER=localhost:9092
```

## 🔌 WebSocket Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `JOIN_GAME` | `{ username: string }` | Join matchmaking queue |
| `MAKE_MOVE` | `{ column: number }` | Place piece in column |
| `RECONNECT` | `{ username: string, gameId?: string }` | Reconnect to game |
| `CHECK_BOT_GAME` | `{ username: string }` | Check for bot game after timeout |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `GAME_STARTED` | `{ gameId, board, players, currentPlayer, status }` | Game begins |
| `MOVE_MADE` | `{ board, move, currentPlayer }` | Move executed |
| `TURN_CHANGED` | `{ currentPlayer }` | Turn switched |
| `GAME_OVER` | `{ winner, status, board }` | Game finished |
| `WAITING_FOR_OPPONENT` | `{ message }` | Waiting in queue |
| `PLAYER_DISCONNECTED` | `{ message }` | Opponent disconnected |
| `ERROR` | `{ message }` | Error occurred |

## 🤖 Bot Strategy

The competitive bot uses a multi-layered strategy:

1. **Immediate Win**: Checks all columns for a winning move
2. **Block Opponent**: Prevents opponent from winning
3. **Center Control**: Prefers center columns (better strategic position)
4. **Threat Creation**: Creates 3-in-a-row setups
5. **Valid Moves**: Always ensures column is not full

Priority order:
1. Win if possible
2. Block opponent win
3. Create threat (3-in-a-row)
4. Play center columns
5. Any valid move

## 📊 Event Streaming Analytics Flow (Redis Streams - Kafka-compatible)

```
Backend Game Events
    ↓
Redis Streams Producer (Kafka-compatible)
    ↓
Redis Stream: game-events
    ↓
Analytics Consumer Service
    ↓
Analytics Processing
    ↓
Metrics Calculation & Logging
```

**Note**: Uses Redis Streams instead of Kafka for event streaming. Redis Streams follows the same event-driven model as Kafka and can be easily switched to Kafka with minimal configuration changes. This approach avoids credit card requirements for managed Kafka services.

**Metrics Calculated**:
- Average game duration
- Top winners (by wins)
- Games per hour/day
- User statistics (wins, games, moves)
- Disconnect/reconnect counts

## 🗄️ Database Schema

### `games` Table
- `id` (VARCHAR): Game ID
- `player1_username`, `player2_username` (VARCHAR)
- `player1_id`, `player2_id` (VARCHAR, nullable)
- `winner` (VARCHAR, nullable)
- `status` (VARCHAR)
- `started_at`, `finished_at` (TIMESTAMP)
- `duration_seconds` (INTEGER)
- `moves_count` (INTEGER)

### `leaderboard` Table
- `username` (VARCHAR, PRIMARY KEY)
- `wins` (INTEGER)
- `games_played` (INTEGER)
- `last_played_at` (TIMESTAMP)

## 🧪 Testing the System

1. **Start services**: `docker-compose up`
2. **Open frontend**: http://localhost:5173
3. **Play a game**:
   - Enter username
   - Wait 10 seconds (or open another tab for PvP)
   - Play against bot
4. **Check leaderboard**: Click "View Leaderboard"
5. **Check analytics**: View Kafka consumer logs

## 🔧 Configuration

### Environment Variables

**Backend**:
- `PORT`: Server port (default: 3000)
- `FRONTEND_URL`: Frontend URL for CORS
- `DB_*`: PostgreSQL connection
- `UPSTASH_REDIS_REST_URL`: Upstash Redis REST API URL
- `UPSTASH_REDIS_REST_TOKEN`: Upstash Redis REST API token

**Frontend**:
- `VITE_SOCKET_URL`: WebSocket server URL
- `VITE_API_URL`: REST API URL

**Analytics Consumer**:
- `UPSTASH_REDIS_REST_URL`: Upstash Redis REST API URL
- `UPSTASH_REDIS_REST_TOKEN`: Upstash Redis REST API token

## 📝 Code Quality

- **TypeScript**: Full type safety
- **Modular Architecture**: Clear separation of concerns
- **Pure Functions**: Game logic is testable
- **Meaningful Names**: Self-documenting code
- **Comments**: Complex logic explained
- **Error Handling**: Graceful error management

## 🐛 Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running: `docker-compose ps`
- Check database credentials in `.env`

### Redis Connection Issues
- Verify Upstash Redis credentials in `.env`
- Check Redis connection: `docker-compose logs backend`
- Ensure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set

### WebSocket Connection Issues
- Verify backend is running on port 3000
- Check CORS settings in backend
- Verify `VITE_SOCKET_URL` in frontend `.env`

### Bot Not Moving
- Check backend logs for errors
- Verify bot AI is being called
- Check WebSocket connection

## 📄 License

This is an assignment project for evaluation purposes.

## 👨‍💻 Development Notes

- **In-Memory State**: Active games use Map (no Redis)
- **Bot Intelligence**: Competitive, not random
- **Reconnection**: 30-second window
- **Matchmaking**: 10-second timeout to bot
- **Analytics**: All events sent to Kafka
- **Production-Ready**: Error handling, logging, graceful shutdown

---

Built with ❤️ for a production-quality assignment



