# Connect Four - System Architecture

## Overview
Production-quality real-time multiplayer Connect Four game with analytics.

## Architecture Components

### 1. Backend Service (Node.js + Express + WebSocket)
- **Express REST API**: Leaderboard endpoints
- **WebSocket Server (Socket.io)**: Real-time game communication
- **Game Engine**: Pure game logic (win detection, move validation)
- **Bot AI**: Competitive strategy (win/block/center preference)
- **Matchmaking**: Username-based with 10s bot fallback
- **State Management**: In-memory Map for active games
- **PostgreSQL**: Persist completed games and leaderboard
- **Kafka Producer**: Emit analytics events

### 2. Frontend (React + Vite)
- **WebSocket Client**: Connect to game server
- **Game UI**: 7x6 grid, turn indicators, win/loss messages
- **Leaderboard View**: Display top players
- **Reconnect Logic**: Automatic reconnection handling

### 3. Kafka Consumer Service
- **Separate Node.js service**: Consumes all game events
- **Analytics Processing**: Calculate metrics
- **Logging**: Event logging and statistics

### 4. Infrastructure
- **PostgreSQL**: Database for persistence
- **Kafka + Zookeeper**: Message queue for analytics
- **Docker Compose**: Orchestrate all services

## Data Flow

1. **Game Flow**:
   - Player connects → Matchmaking → Game starts
   - Moves via WebSocket → Game state updated → Broadcast to players
   - Game ends → Save to PostgreSQL → Emit Kafka event

2. **Analytics Flow**:
   - Backend emits Kafka events (GAME_STARTED, MOVE_PLAYED, etc.)
   - Kafka Consumer processes events
   - Metrics calculated and logged

## WebSocket Events

**Client → Server**:
- `JOIN_GAME`: Join matchmaking queue
- `MAKE_MOVE`: Place piece in column
- `RECONNECT`: Reconnect to existing game

**Server → Client**:
- `GAME_STARTED`: Game begins (players info)
- `MOVE_MADE`: Move executed (board state)
- `GAME_OVER`: Game finished (winner/draw)
- `TURN_CHANGED`: Current player's turn
- `ERROR`: Error message
- `GAME_FORFEITED`: Opponent disconnected

## Bot Strategy

1. **Win Check**: If bot can win in 1 move → play it
2. **Block Check**: If opponent can win next move → block it
3. **Center Preference**: Prefer columns 3, 4, 2, 5, 1, 6, 0
4. **Setup Plays**: Try to create 3-in-a-row opportunities
5. **Valid Moves Only**: Always check column availability



