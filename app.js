import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import errorHandler from './utils/errorHandler.js';
import cityRouter from './routes/cityRoutes.js';
const app = express();

// 1. Connect to database
connectDB();

// 2. Middlewares
app.use(cors());
app.use(express.json());

// 3. Routes
app.use('/api/auth', authRoutes);
app.use('/api/cities/', cityRouter);
// 4. Error handling
app.use(errorHandler);

export default app;