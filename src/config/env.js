import dotenv from 'dotenv';
import Joi from 'joi';

dotenv.config();

const schema = Joi.object({
    PORT: Joi.number().default(5000),
    NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
    MONGO_URI: Joi.string().required(),
    REDIS_URI: Joi.string().required(),
    JWT_ACCESS_SECRET: Joi.string().required(),
    JWT_REFRESH_SECRET: Joi.string().required(),
    JWT_ACCESS_EXPIRY: Joi.string().default('15m'),
    JWT_REFRESH_EXPIRY: Joi.string().default('7d'),
    CORS_ORIGIN: Joi.string().default('http://localhost:5173'),
    LOG_LEVEL: Joi.string().valid('info', 'warn', 'error', 'debug').default('info'),
}).unknown(true);

const { error, value } = schema.validate(process.env);

if (error) {
    throw new Error(`Environment validation failed: ${error.message}`);
}

export const env = {
    port: value.PORT,
    nodeEnv: value.NODE_ENV,
    mongoUri: value.MONGO_URI,
    redisUri: value.REDIS_URI,
    jwt: {
        accessSecret: value.JWT_ACCESS_SECRET,
        refreshSecret: value.JWT_REFRESH_SECRET,
        accessExpiry: value.JWT_ACCESS_EXPIRY,
        refreshExpiry: value.JWT_REFRESH_EXPIRY,
    },
    corsOrigin: value.CORS_ORIGIN,
    logLevel: value.LOG_LEVEL,
};