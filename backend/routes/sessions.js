import express from 'express';
import { getAllSessions, getSessionsByFilter, getLiveSessions } from '../controllers/sessionsController.js';
import { createSession, updateSession, deleteSession } from '../controllers/sessionAdminController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Public routes (authenticated users)
router.get('/', authenticateToken, getAllSessions);
router.get('/filter', authenticateToken, getSessionsByFilter);
router.get('/live', authenticateToken, getLiveSessions);

// Admin routes (organizers only)
router.post('/', authenticateToken, requireRole(['organizer']), createSession);
router.put('/:id', authenticateToken, requireRole(['organizer']), updateSession);
router.delete('/:id', authenticateToken, requireRole(['organizer']), deleteSession);

export default router;

