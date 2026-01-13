import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import sessionsRoutes from './routes/sessions.js';
import checkinRoutes from './routes/checkin.js';
import mapRoutes from './routes/map.js';
import networkingRoutes from './routes/networking.js';
import feedbackRoutes from './routes/feedback.js';
import materialsRoutes from './routes/materials.js';
import adminRoutes from './routes/admin.js';
import reportsRoutes from './routes/reports.js';
import notificationsRoutes from './routes/notifications.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionsRoutes);
app.use('/api/checkin', checkinRoutes);
app.use('/api/map', mapRoutes);
app.use('/api/networking', networkingRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/materials', materialsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/notifications', notificationsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Hybrid Conference Hub API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

