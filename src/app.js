import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { config } from './config/config.js';
import departmentRouter from './routes/departmentRouter.js';
import authRouter from './routes/authRouter.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(compression());
app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/v1/departments', departmentRouter);
app.use('/api/v1/auth', authRouter);

app.get('/api/v1/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is healthy.'
    });
});

import { errorMiddleware } from './middlewares/error.middleware.js';

// all routes above

app.use(errorMiddleware);

export default app;
