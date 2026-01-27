import Redis from 'ioredis';

type RedisClientLike = {
  enabled: boolean;
  ping: () => Promise<string>;
  llen: (key: string) => Promise<number>;
  lpush: (key: string, value: string) => Promise<number>;
  rpop: (key: string) => Promise<string | null>;
  incr: (key: string) => Promise<number>;
  pexpire: (key: string, ms: number) => Promise<number>;
};

const redisUrl = process.env.REDIS_URL?.trim();
const redisEnabled = Boolean(redisUrl);

// If REDIS_URL is not provided, we run in "Redis disabled" mode.
// This keeps `npm run dev` working without having Redis installed/running.
const disabledRedis: RedisClientLike = {
  enabled: false,
  ping: async () => 'disabled',
  llen: async () => 0,
  lpush: async () => 0,
  rpop: async () => null,
  incr: async () => 0,
  pexpire: async () => 0,
};

let client: Redis | null = null;

if (redisEnabled) {
  client = new Redis(redisUrl!, {
    // Avoid crashing / spamming when Redis is temporarily unavailable.
    // If Redis is down, callers will hit try/catch and we fail open.
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    lazyConnect: true,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 1000);
      return delay;
    },
  });

  // Only log once-ish; ioredis can be noisy on reconnect loops.
  let loggedError = false;
  client.on('error', (err) => {
    if (!loggedError) {
      loggedError = true;
      console.error('Redis unavailable (features degraded):', err?.message || err);
    }
  });
}

const redis: RedisClientLike = redisEnabled && client
  ? {
      enabled: true,
      ping: async () => {
        await client!.connect().catch(() => undefined);
        return await client!.ping();
      },
      llen: async (key) => {
        await client!.connect().catch(() => undefined);
        return await client!.llen(key);
      },
      lpush: async (key, value) => {
        await client!.connect().catch(() => undefined);
        return await client!.lpush(key, value);
      },
      rpop: async (key) => {
        await client!.connect().catch(() => undefined);
        return await client!.rpop(key);
      },
      incr: async (key) => {
        await client!.connect().catch(() => undefined);
        return await client!.incr(key);
      },
      pexpire: async (key, ms) => {
        await client!.connect().catch(() => undefined);
        return await client!.pexpire(key, ms);
      },
    }
  : disabledRedis;

export default redis;