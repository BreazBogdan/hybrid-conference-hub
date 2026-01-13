import express from 'express';
import { getOverview, getSessions, getAnalytics, downloadReport } from '../controllers/reportsController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and organizer role
router.get('/overview', authenticateToken, requireRole(['organizer']), getOverview);
router.get('/sessions', authenticateToken, requireRole(['organizer']), getSessions);
router.get('/analytics', authenticateToken, requireRole(['organizer']), getAnalytics);
router.get('/download', authenticateToken, requireRole(['organizer']), downloadReport);

export default router;
