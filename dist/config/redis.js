"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRedisHealth = exports.getRedisClient = exports.isRedisEnabled = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Set REDIS_ENABLED=false to skip Redis entirely during local development.
const redisEnabled = process.env.REDIS_ENABLED !== 'false' && process.env.REDIS_ENABLED !== '0';
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
let redisClient = null;
const createRedisClient = () => {
    const client = new ioredis_1.default(redisUrl, {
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
const isRedisEnabled = () => redisEnabled;
exports.isRedisEnabled = isRedisEnabled;
const getRedisClient = () => {
    if (!redisEnabled) {
        return null;
    }
    if (!redisClient) {
        redisClient = createRedisClient();
    }
    return redisClient;
};
exports.getRedisClient = getRedisClient;
const getRedisHealth = async () => {
    const client = (0, exports.getRedisClient)();
    if (!client) {
        return { enabled: false, connected: false };
    }
    try {
        await client.ping();
        return { enabled: true, connected: true };
    }
    catch {
        return { enabled: true, connected: false };
    }
};
exports.getRedisHealth = getRedisHealth;
exports.default = (0, exports.getRedisClient)();
