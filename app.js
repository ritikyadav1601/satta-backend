import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import errorHandler from './utils/errorHandler.js';
import cityRouter from './routes/cityRoutes.js';
import { getSectionById, initializeSections, updateSection } from './controllers/order.js';
const app = express();

// 1. Connect to database
connectDB();

// 2. Middlewares
const corsOptions = {
    origin: [
        'http://167.88.39.251:3000', // <-- frontend on localhost
        'http://a4satta.com',
        'https://a4satta.com',
        'http://www.a4satta.com',
        'https://www.a4satta.com',
        'http://a4sattakingnews.com',
        'https://a4sattakingnews.com',
        'http://localhost:3000', 'http://10.0.0.167:3000'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

// 3. Routes
app.use('/api/auth', authRoutes);

app.use('/api/cities/', cityRouter);

app.get("/api/timing-sections", getSectionById);

app.put("/api/timing-sections/:id", updateSection);

app.get('/', (req, res) => {
    return res.status(200).send("Server is working fine. 2");
})

// 4. Error handling
app.use(errorHandler);
initializeSections();
export default app;