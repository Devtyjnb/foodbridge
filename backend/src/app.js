import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import healthRoutes from './routes/healthRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandlers.js';

const app = express();

app.use(helmet());                         // safer HTTP headers
app.use(morgan('dev'));                    // logs each request
app.use(express.json({ limit: '100kb' })); // reads JSON bodies

app.use('/api/health', healthRoutes);

// These two must come last
app.use(notFound);
app.use(errorHandler);

export default app;