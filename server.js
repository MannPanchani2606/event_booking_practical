import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import connectDB from './config/db.js';
import swaggerSpec from './docs/swagger.js';
import errorHandler from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import bookingsRoutes from './routes/bookingsRoutes.js';
import eventsRoutes from './routes/eventsRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB before starting server
connectDB();

// Middleware to parse JSON request bodies
app.use(express.json());

// Middleware to parse cookies (used for JWT refresh tokens, sessions, etc.)
app.use(cookieParser());

// Routes
app.use('/auth', authRoutes);
app.use('/events', eventsRoutes);
app.use('/bookings', bookingsRoutes);

// API documentation (Swagger UI available at /docs)
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check route (simple API status + environment info)
app.get('/', (req, res) =>
  res.json({ ok: true, env: process.env.NODE_ENV || 'development' })
);

// Centralized error handler
app.use(errorHandler);

// Start Express server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
