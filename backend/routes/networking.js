import express from 'express';
import { 
  getRecommendations, 
  getUserProfile, 
  sendConnectionRequest, 
  updateInterests,
  respondToConnectionRequest,
  getConnections,
  getPendingRequests,
  sendMessage,
  getMessages
} from '../controllers/networkingController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.get('/recommendations', authenticateToken, getRecommendations);
router.get('/user/:id', authenticateToken, getUserProfile);
router.post('/connect/:targetId', authenticateToken, sendConnectionRequest);
router.put('/interests', authenticateToken, updateInterests);
router.put('/connection/:connectionId/respond', authenticateToken, respondToConnectionRequest);
router.get('/connections', authenticateToken, getConnections);
router.get('/pending-requests', authenticateToken, getPendingRequests);
router.post('/message', authenticateToken, sendMessage);
router.get('/messages/:userId', authenticateToken, getMessages);

export default router;
