import { Redis } from '@upstash/redis';
import * as dotenv from 'dotenv';
import { GameEvent } from './types/events';
import { AnalyticsMetrics } from './analytics/metrics';

dotenv.config();

// Initialize Redis client (Upstash Redis REST API)
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
});

const STREAM_NAME = 'game-events';
let lastProcessedId = '$'; // Start from latest messages

const metrics = new AnalyticsMetrics();

async function startConsumer() {
  try {
    // Test connection
    await redis.ping();
    console.log('Redis Streams consumer connected (Kafka-compatible event streaming)');

    // Start consuming messages
    console.log('Redis Streams consumer started, listening for game events...');
    
    // Poll for new messages (Upstash Redis REST API compatible approach)
    setInterval(async () => {
      try {
        // Read new messages from the stream (polling approach)
        // Upstash Redis REST API format
        const result = await redis.xread(
          STREAM_NAME,
          lastProcessedId,
          { count: 10 }
        ) as any;

        if (result && result.length > 0 && result[0] && result[0][1]) {
          const streamData = result[0];
          const messages = streamData[1] as Array<[string, string[]]>;
          
          for (const [messageId, fields] of messages) {
            try {
              // Parse fields array - Upstash returns fields as array [key1, value1, key2, value2, ...]
              const fieldMap: Record<string, string> = {};
              for (let i = 0; i < fields.length; i += 2) {
                fieldMap[fields[i]] = fields[i + 1];
              }
              
              // Parse event data
              const eventData = JSON.parse(fieldMap.data || '{}');
              const event: GameEvent = eventData;
              
              // Process event
              metrics.processEvent(event);
              
              // Update last processed ID
              lastProcessedId = messageId;
            } catch (error) {
              console.error('Error processing message:', error);
            }
          }
        }
      } catch (error: any) {
        // No messages available is not an error
        if (error.message && !error.message.includes('timeout') && !error.message.includes('no such key')) {
          console.error('Error reading from stream:', error);
        }
      }
    }, 2000); // Poll every 2 seconds

  } catch (error) {
    console.error('Error starting Redis Streams consumer:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down consumer');
  process.exit(0);
});

startConsumer();
