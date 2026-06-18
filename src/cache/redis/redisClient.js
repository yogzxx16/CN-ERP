import Redis from 'ioredis';
import { env } from '../../config/env.js';
import logger from '../../config/logger.js';

const redisClient = new Redis(env.redisUri, {
    lazyConnect: true,
    maxRetriesPerRequest: 3,
});

redisClient.on('connect', () => logger.info('Redis connected successfully.'));
redisClient.on('error', (err) => logger.error(`Redis error: ${err.message}`));
redisClient.on('close', () => logger.warn('Redis connection closed.'));

export const connectRedis = async () => {
    try {
        await redisClient.connect();
    } catch (err) {
        logger.error(`Redis connection failed: ${err.message}`);
        process.exit(1);
    }
};

export default redisClient;