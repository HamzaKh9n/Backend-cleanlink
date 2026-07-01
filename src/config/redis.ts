import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

// Set REDIS_ENABLED=false to skip Redis entirely during local development.
const redisEnabled = process.env.REDIS_ENABLED !== 'false' && process.env.REDIS_ENABLED !== '0';
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

let redisClient: Redis | null = null;

const createRedisClient = () => {
  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });

  client.on('connect', () => {
    // Redis connected
  });

  client.on('error', (err) => {
    console.error('❌ Redis error:', err);
  });

  return client;
};

export const isRedisEnabled = () => redisEnabled;

export const getRedisClient = () => {
  if (!redisEnabled) {
    return null;
  }

  if (!redisClient) {
    redisClient = createRedisClient();
  }

  return redisClient;
};

export const getRedisHealth = async () => {
  const client = getRedisClient();

  if (!client) {
    return { enabled: false, connected: false };
  }

  try {
    await client.ping();
    return { enabled: true, connected: true };
  } catch {
    return { enabled: true, connected: false };
  }
};

export default getRedisClient();