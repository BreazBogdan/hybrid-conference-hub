import express from 'express';
import { sendNotification, getNotifications, getUserNotifications } from '../controllers/notificationsController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Send notification (organizer only)
router.post('/send', authenticateToken, requireRole(['organizer']), sendNotification);

// Get all notifications (authenticated users)
router.get('/', authenticateToken, getNotifications);

// Get notifications for specific user
router.get('/user/:userId', authenticateToken, getUserNotifications);

export default router;
