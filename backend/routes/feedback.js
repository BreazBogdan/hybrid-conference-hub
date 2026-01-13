import express from 'express';
import { submitFeedback, getFeedbackBySession } from '../controllers/feedbackController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticateToken, submitFeedback);
router.get('/session/:sessionId', authenticateToken, getFeedbackBySession);

export default router;

