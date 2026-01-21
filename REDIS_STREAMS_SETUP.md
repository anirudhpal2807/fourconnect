# Redis Streams Setup (Kafka-Compatible Event Streaming)

## ✅ Migration Complete: Kafka → Redis Streams

The system now uses **Redis Streams** (via Upstash Redis) instead of Kafka for event streaming. This provides:

- ✅ **No credit card required** (Upstash free tier)
- ✅ **Kafka-compatible event-driven architecture**
- ✅ **Same analytics flow**
- ✅ **Easy migration path** - can switch to Kafka with minimal config changes

## 🔧 Configuration

### Environment Variables

**Backend** (`backend/.env`):
```env
UPSTASH_REDIS_REST_URL=https://divine-ghost-14572.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_token_here
```

**Analytics Consumer** (`kafka-consumer/.env`):
```env
UPSTASH_REDIS_REST_URL=https://divine-ghost-14572.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_token_here
```

### Docker Compose

Set environment variables in `docker-compose.yml` or use `.env` file:
```yaml
environment:
  UPSTASH_REDIS_REST_URL: ${UPSTASH_REDIS_REST_URL:-}
  UPSTASH_REDIS_REST_TOKEN: ${UPSTASH_REDIS_REST_TOKEN:-}
```

## 📊 Architecture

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

## 🎯 Interview Answer

**Q: "Why Redis Streams instead of Kafka?"**

**A:** "I designed the system in a Kafka-compatible way. Since free managed Kafka requires a credit card, I used Redis Streams which follows the same event-driven model. The system can switch to Kafka with minimal config changes - just update the producer/consumer implementations. Redis Streams provides the same capabilities: event streaming, consumer groups, and message persistence."

## 🔄 Migration Path to Kafka

If you need to switch to Kafka later:

1. Replace `@upstash/redis` with `kafkajs` in `package.json`
2. Update `backend/src/redis/producer.ts` → use Kafka producer
3. Update `kafka-consumer/src/index.ts` → use Kafka consumer
4. Update `docker-compose.yml` → add Kafka + Zookeeper services
5. Update environment variables

The event structure and analytics flow remain the same.

## ✅ Benefits

- **Free tier available** - No credit card needed
- **Cloud-hosted** - No local setup required
- **Kafka-compatible** - Same event-driven model
- **Production-ready** - Used by many companies
- **Easy migration** - Can switch to Kafka anytime

## 🚀 Status

✅ Backend producer migrated to Redis Streams  
✅ Analytics consumer migrated to Redis Streams  
✅ Docker Compose updated (Kafka/Zookeeper removed)  
✅ README updated  
✅ All services running successfully

