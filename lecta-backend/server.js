import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import userRoutes from './routes/userRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import userRouter from './routes/userRoutes.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// როუტები
app.use('/api/auth', userRoutes);
app.use('/api/content', noteRoutes);
app.use('/api/users', userRouter);

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Lecta Backend Running on port ${PORT}`);
    console.log(`🔗 Local Network Access: http://192.168.100.5:${PORT}`);
});