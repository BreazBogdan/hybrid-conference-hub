import { readJSONFile, writeJSONFile } from '../utils/jsonReader.js';
import { v4 as uuidv4 } from 'uuid';

// Send a notification
export const sendNotification = async (req, res) => {
  try {
    const { title, message, target } = req.body;
    const user = req.user; // From authenticateToken middleware

    // Validation
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }
    if (!target || !target.trim()) {
      return res.status(400).json({ error: 'Target is required' });
    }

    // Validate target format
    const validTargets = ['all', 'role:participant', 'role:organizer'];
    const isSpecificUser = target.startsWith('user:');
    if (!validTargets.includes(target) && !isSpecificUser) {
      return res.status(400).json({ error: 'Invalid target. Use: all, role:participant, role:organizer, or user:userId' });
    }

    // Read existing notifications
    let notifications = [];
    try {
      notifications = await readJSONFile('notifications.json');
    } catch (error) {
      // File doesn't exist yet, start with empty array
      notifications = [];
    }

    // Create notification
    const notification = {
      id: uuidv4(),
      title: title.trim(),
      message: message.trim(),
      target: target.trim(),
      sentBy: user.name || user.email,
      sentById: user.id,
      timestamp: new Date().toISOString(),
      status: 'delivered'
    };

    // Save notification
    notifications.push(notification);
    const success = await writeJSONFile('notifications.json', notifications);

    if (!success) {
      return res.status(500).json({ error: 'Failed to save notification' });
    }

    res.status(201).json({
      message: 'Notification sent successfully',
      notification
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all notifications (for organizers/admin)
export const getNotifications = async (req, res) => {
  try {
    let notifications = [];
    try {
      notifications = await readJSONFile('notifications.json');
    } catch (error) {
      // File doesn't exist, return empty array
      notifications = [];
    }

    // Sort by timestamp descending (newest first)
    notifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get notifications for a specific user
export const getUserNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = req.user; // From authenticateToken middleware

    // Users can only see their own notifications (unless organizer)
    if (user.role !== 'organizer' && user.id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    let notifications = [];
    try {
      notifications = await readJSONFile('notifications.json');
    } catch (error) {
      notifications = [];
    }

    // Read users to get user role
    const users = await readJSONFile('users.json');
    const targetUser = users.find(u => u.id === userId);
    
    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Filter notifications that apply to this user
    const userNotifications = notifications.filter(notification => {
      const { target } = notification;

      // Check if notification targets this specific user
      if (target === `user:${userId}`) {
        return true;
      }

      // Check if notification targets all users
      if (target === 'all') {
        return true;
      }

      // Check if notification targets user's role
      if (target === `role:${targetUser.role}`) {
        return true;
      }

      return false;
    });

    // Sort by timestamp descending
    userNotifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json(userNotifications);
  } catch (error) {
    console.error('Get user notifications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
