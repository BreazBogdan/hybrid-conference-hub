import express from 'express';
import { getMaterialsBySession, getAllMaterials } from '../controllers/materialsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getAllMaterials);
router.get('/session/:sessionId', authenticateToken, getMaterialsBySession);

export default router;

