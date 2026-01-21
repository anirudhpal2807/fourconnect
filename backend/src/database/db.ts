import { Pool, PoolClient } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'connectfour',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

export async function initializeDatabase(): Promise<void> {
  const client = await pool.connect();
  try {
    // Read and execute schema
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await client.query(schema);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

export async function saveGame(
  gameId: string,
  player1Username: string,
  player2Username: string,
  player1Id: string | null,
  player2Id: string | null,
  winner: string | null,
  status: string,
  startedAt: Date,
  finishedAt: Date | null,
  movesCount: number
): Promise<void> {
  const duration = finishedAt ? Math.floor((finishedAt.getTime() - startedAt.getTime()) / 1000) : null;
  
  await pool.query(
    `INSERT INTO games (id, player1_username, player2_username, player1_id, player2_id, winner, status, started_at, finished_at, duration_seconds, moves_count)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (id) DO UPDATE SET
       winner = EXCLUDED.winner,
       status = EXCLUDED.status,
       finished_at = EXCLUDED.finished_at,
       duration_seconds = EXCLUDED.duration_seconds,
       moves_count = EXCLUDED.moves_count`,
    [gameId, player1Username, player2Username, player1Id, player2Id, winner, status, startedAt, finishedAt, duration, movesCount]
  );
}

export async function updateLeaderboard(username: string, won: boolean): Promise<void> {
  await pool.query(
    `INSERT INTO leaderboard (username, wins, games_played, last_played_at)
     VALUES ($1, $2, 1, CURRENT_TIMESTAMP)
     ON CONFLICT (username) DO UPDATE SET
       wins = leaderboard.wins + CASE WHEN $2 = 1 THEN 1 ELSE 0 END,
       games_played = leaderboard.games_played + 1,
       last_played_at = CURRENT_TIMESTAMP,
       updated_at = CURRENT_TIMESTAMP`,
    [username, won ? 1 : 0]
  );
}

export async function getLeaderboard(limit: number = 10): Promise<Array<{ username: string; wins: number; games_played: number }>> {
  const result = await pool.query(
    `SELECT username, wins, games_played
     FROM leaderboard
     ORDER BY wins DESC, games_played ASC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}

export { pool };



