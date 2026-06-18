import app from './src/app.js';
import { config } from './src/config/config.js';
import logger from './src/config/logger.js';
import { connectDatabase } from './src/config/database.js';

const PORT = config.port;

const startServer = async () => {
    await connectDatabase();

    app.listen(PORT, () => {
        logger.info(`Server running on port ${PORT} [${config.nodeEnv}]`);
    });
};

startServer();