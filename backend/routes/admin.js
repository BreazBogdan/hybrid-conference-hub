import express from 'express';
import { getStats } from '../controllers/adminController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and organizer role
router.get('/stats', authenticateToken, requireRole(['organizer']), getStats);

export default router;
