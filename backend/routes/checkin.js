import express from 'express';
import { generateQR, validateQR, generateBadgePDF } from '../controllers/checkinController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/qr', authenticateToken, generateQR);
router.post('/validate', authenticateToken, validateQR);
router.get('/badge/:userId', authenticateToken, generateBadgePDF);

export default router;

