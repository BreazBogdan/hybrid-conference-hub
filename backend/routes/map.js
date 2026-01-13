import express from 'express';
import { getMap } from '../controllers/mapController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getMap);

export default router;

