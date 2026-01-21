import { Redis } from '@upstash/redis';
import * as dotenv from 'dotenv';

dotenv.config();

// Initialize Redis client (Upstash Redis REST API)
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
});

const STREAM_NAME = 'game-events';

export async function initializeRedisProducer(): Promise<void> {
  try {
    // Test connection
    await redis.ping();
    console.log('Redis Streams producer connected (Kafka-compatible event streaming)');
  } catch (error) {
    console.error('Error connecting to Redis:', error);
    // Don't throw - analytics should not break the game
  }
}

export async function disconnectRedisProducer(): Promise<void> {
  // Redis REST API doesn't need explicit disconnect
  console.log('Redis producer disconnected');
}

export type GameEvent = 
  | { type: 'GAME_STARTED'; gameId: string; player1: string; player2: string; isBot: boolean }
  | { type: 'MOVE_PLAYED'; gameId: string; player: string; row: number; col: number; moveNumber: number }
  | { type: 'GAME_FINISHED'; gameId: string; winner: string | null; status: string; duration: number; movesCount: number }
  | { type: 'PLAYER_DISCONNECTED'; gameId: string; player: string }
  | { type: 'PLAYER_RECONNECTED'; gameId: string; player: string };

/**
 * Emit event to Redis Streams (Kafka-compatible)
 * Uses Redis Streams which follows the same event-driven model as Kafka
 */
export async function emitEvent(event: GameEvent): Promise<void> {
  try {
    const eventData = {
      ...event,
      timestamp: new Date().toISOString(),
    };

    // Add to Redis Stream (similar to Kafka topic)
    await redis.xadd(STREAM_NAME, '*', {
      gameId: event.gameId,
      type: event.type,
      data: JSON.stringify(eventData),
    });
  } catch (error) {
    console.error('Error emitting Redis Stream event:', error);
    // Don't throw - analytics should not break the game
  }
}

