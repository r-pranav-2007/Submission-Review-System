import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import connectDB from './config/db.js';
import openapi from './docs/openapi.js';
import { errorHandler, notFound } from './middleware/error.js';
import authRoutes from './routes/authRoutes.js';
import submissionRoutes from './routes/submissionRoutes.js';

const app = express();
// Hosts such as Render set PORT; 5000 is the local default.
const PORT = process.env.PORT || 5000;

// Behind Render's proxy, req.ip must come from X-Forwarded-For (one hop) so
// that rate limiting counts each client rather than the proxy.
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// CLIENT_URL is one origin or a comma-separated list of them.
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors((req, done) => {
    // Swagger UI at /api/docs calls the API from the server's own origin.
    const ownOrigin = `${req.protocol}://${req.get('host')}`;
    done(null, {
      origin(origin, callback) {
        // No Origin header: same-origin, curl or a health check, not a browser on another site.
        if (!origin || origin === ownOrigin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        const error = new Error('Origin not allowed by CORS');
        error.statusCode = 403;
        return callback(error);
      },
      credentials: true,
    });
  })
);
app.use(express.json());
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.get('/', (req, res) => {
  res.json({
    name: 'Submission Review System API',
    status: 'ok',
    docs: '/api/docs',
    health: '/api/health',
  });
});

app.get('/api/health',(req, res) => {
  res.json({ status: 'ok', db: mongoose.STATES[mongoose.connection.readyState] });
});

app.get('/api/docs.json', (req, res) => {
  res.json(openapi);
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));

app.use('/api/auth', authRoutes);
app.use('/api/submissions', submissionRoutes);

app.use(notFound);
app.use(errorHandler);

await connectDB();
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
