import { readJSONFile, writeJSONFile } from '../utils/jsonReader.js';
import { v4 as uuidv4 } from 'uuid';

// Get networking recommendations for the logged-in user
export const getRecommendations = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const users = await readJSONFile('users.json');
    
    const currentUser = users.find(u => u.id === currentUserId);
    if (!currentUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const currentUserInterests = currentUser.interests || [];
    
    // Get existing connections to exclude from recommendations
    let connections = [];
    try {
      connections = await readJSONFile('connections.json');
    } catch (error) {
      connections = [];
    }

    // Get users already connected (accepted) or with pending requests
    const connectedUserIds = new Set();
    connections.forEach(conn => {
      if (conn.fromUserId === currentUserId || conn.toUserId === currentUserId) {
        if (conn.status === 'accepted' || conn.status === 'pending') {
          if (conn.fromUserId === currentUserId) {
            connectedUserIds.add(conn.toUserId);
          } else {
            connectedUserIds.add(conn.fromUserId);
          }
        }
      }
    });

    // Calculate match scores for other users
    const recommendations = users
      .filter(user => user.id !== currentUserId && !connectedUserIds.has(user.id)) // Exclude current user and already connected users
      .map(user => {
        const userInterests = user.interests || [];
        
        // Calculate common interests
        const commonInterests = currentUserInterests.filter(interest =>
          userInterests.includes(interest)
        );
        
        // Match score = number of shared interests
        const match_score = commonInterests.length;
        
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          interests: userInterests,
          match_score,
          common_interests: commonInterests
        };
      })
      .filter(rec => rec.match_score > 0) // Only include users with at least one common interest
      .sort((a, b) => b.match_score - a.match_score) // Sort by match score descending
      .slice(0, 10); // Return top 10 matches

    res.json(recommendations);
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user profile information
export const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const users = await readJSONFile('users.json');
    
    const user = users.find(u => u.id === id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Return user data (without password hash)
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      interests: user.interests || []
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Send connection request
export const sendConnectionRequest = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { targetId } = req.params;
    
    const users = await readJSONFile('users.json');
    const targetUser = users.find(u => u.id === targetId);
    const currentUser = users.find(u => u.id === currentUserId);
    
    if (!targetUser) {
      return res.status(404).json({ error: 'Target user not found' });
    }

    if (targetId === currentUserId) {
      return res.status(400).json({ error: 'Cannot connect to yourself' });
    }

    // Check for existing connection
    let connections = [];
    try {
      connections = await readJSONFile('connections.json');
    } catch (error) {
      connections = [];
    }

    // Check if connection already exists
    const existingConnection = connections.find(
      conn => 
        (conn.fromUserId === currentUserId && conn.toUserId === targetId) ||
        (conn.fromUserId === targetId && conn.toUserId === currentUserId)
    );

    if (existingConnection) {
      if (existingConnection.status === 'pending') {
        return res.status(400).json({ error: 'Connection request already pending' });
      }
      if (existingConnection.status === 'accepted') {
        return res.status(400).json({ error: 'Already connected' });
      }
    }

    // Create new connection request
    const connection = {
      id: uuidv4(),
      fromUserId: currentUserId,
      fromUserName: currentUser.name,
      toUserId: targetId,
      toUserName: targetUser.name,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    connections.push(connection);
    await writeJSONFile('connections.json', connections);

    // Create notification for target user
    let notifications = [];
    try {
      notifications = await readJSONFile('notifications.json');
    } catch (error) {
      notifications = [];
    }

    const notification = {
      id: uuidv4(),
      title: 'New Connection Request',
      message: `${currentUser.name} wants to connect with you`,
      target: `user:${targetId}`,
      sentBy: currentUser.name,
      sentById: currentUserId,
      timestamp: new Date().toISOString(),
      status: 'delivered',
      type: 'connection_request',
      connectionId: connection.id
    };

    notifications.push(notification);
    await writeJSONFile('notifications.json', notifications);

    res.json({
      message: `Connection request sent to ${targetUser.name}`,
      targetUserId: targetId,
      targetUserName: targetUser.name,
      connectionId: connection.id
    });
  } catch (error) {
    console.error('Send connection request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update user interests (isolated to networking feature)
export const updateInterests = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { interests } = req.body;

    // Validate interests is an array
    if (!Array.isArray(interests)) {
      return res.status(400).json({ error: 'Interests must be an array' });
    }

    // Validate each interest is a string
    if (interests.some(interest => typeof interest !== 'string' || !interest.trim())) {
      return res.status(400).json({ error: 'All interests must be non-empty strings' });
    }

    // Trim and filter empty interests
    const cleanedInterests = interests
      .map(interest => interest.trim())
      .filter(interest => interest.length > 0);

    const users = await readJSONFile('users.json');
    const userIndex = users.findIndex(u => u.id === currentUserId);

    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user interests
    users[userIndex].interests = cleanedInterests;
    await writeJSONFile('users.json', users);

    // Return updated user data (without password hash)
    res.json({
      message: 'Interests updated successfully',
      user: {
        id: users[userIndex].id,
        name: users[userIndex].name,
        email: users[userIndex].email,
        role: users[userIndex].role,
        interests: users[userIndex].interests
      }
    });
  } catch (error) {
    console.error('Update interests error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Accept or reject connection request
export const respondToConnectionRequest = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { connectionId } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be "accept" or "reject"' });
    }

    let connections = [];
    try {
      connections = await readJSONFile('connections.json');
    } catch (error) {
      connections = [];
    }

    const connectionIndex = connections.findIndex(conn => conn.id === connectionId);
    if (connectionIndex === -1) {
      return res.status(404).json({ error: 'Connection request not found' });
    }

    const connection = connections[connectionIndex];

    // Verify the current user is the recipient
    if (connection.toUserId !== currentUserId) {
      return res.status(403).json({ error: 'You are not authorized to respond to this request' });
    }

    // Verify status is pending
    if (connection.status !== 'pending') {
      return res.status(400).json({ error: 'Connection request is not pending' });
    }

    // Update connection status
    connections[connectionIndex].status = action === 'accept' ? 'accepted' : 'rejected';
    connections[connectionIndex].respondedAt = new Date().toISOString();

    await writeJSONFile('connections.json', connections);

    // If accepted, create notification for the sender
    if (action === 'accept') {
      const users = await readJSONFile('users.json');
      const currentUser = users.find(u => u.id === currentUserId);

      let notifications = [];
      try {
        notifications = await readJSONFile('notifications.json');
      } catch (error) {
        notifications = [];
      }

      const notification = {
        id: uuidv4(),
        title: 'Connection Accepted',
        message: `${currentUser.name} accepted your connection request`,
        target: `user:${connection.fromUserId}`,
        sentBy: currentUser.name,
        sentById: currentUserId,
        timestamp: new Date().toISOString(),
        status: 'delivered',
        type: 'connection_accepted',
        connectionId: connection.id
      };

      notifications.push(notification);
      await writeJSONFile('notifications.json', notifications);
    }

    res.json({
      message: `Connection request ${action === 'accept' ? 'accepted' : 'rejected'}`,
      connection: connections[connectionIndex]
    });
  } catch (error) {
    console.error('Respond to connection request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user's connections (accepted)
export const getConnections = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    
    let connections = [];
    try {
      connections = await readJSONFile('connections.json');
    } catch (error) {
      connections = [];
    }

    const users = await readJSONFile('users.json');

    // Get accepted connections for current user
    const userConnections = connections
      .filter(conn => 
        conn.status === 'accepted' &&
        (conn.fromUserId === currentUserId || conn.toUserId === currentUserId)
      )
      .map(conn => {
        const otherUserId = conn.fromUserId === currentUserId ? conn.toUserId : conn.fromUserId;
        const otherUser = users.find(u => u.id === otherUserId);
        return {
          connectionId: conn.id,
          userId: otherUserId,
          name: otherUser?.name || 'Unknown',
          email: otherUser?.email || '',
          role: otherUser?.role || '',
          interests: otherUser?.interests || [],
          connectedAt: conn.respondedAt || conn.createdAt
        };
      });

    res.json(userConnections);
  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get pending connection requests (incoming)
export const getPendingRequests = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    
    let connections = [];
    try {
      connections = await readJSONFile('connections.json');
    } catch (error) {
      connections = [];
    }

    const users = await readJSONFile('users.json');

    // Get pending requests where current user is the recipient
    const pendingRequests = connections
      .filter(conn => 
        conn.status === 'pending' &&
        conn.toUserId === currentUserId
      )
      .map(conn => {
        const requester = users.find(u => u.id === conn.fromUserId);
        return {
          connectionId: conn.id,
          fromUserId: conn.fromUserId,
          fromUserName: requester?.name || 'Unknown',
          fromUserEmail: requester?.email || '',
          fromUserRole: requester?.role || '',
          createdAt: conn.createdAt
        };
      });

    res.json(pendingRequests);
  } catch (error) {
    console.error('Get pending requests error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Send a message (chat)
export const sendMessage = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { recipientId, message } = req.body;

    if (!recipientId || !message || !message.trim()) {
      return res.status(400).json({ error: 'Recipient ID and message are required' });
    }

    // Verify connection exists and is accepted
    let connections = [];
    try {
      connections = await readJSONFile('connections.json');
    } catch (error) {
      connections = [];
    }

    const connection = connections.find(conn =>
      conn.status === 'accepted' &&
      ((conn.fromUserId === currentUserId && conn.toUserId === recipientId) ||
       (conn.fromUserId === recipientId && conn.toUserId === currentUserId))
    );

    if (!connection) {
      return res.status(403).json({ error: 'You are not connected with this user' });
    }

    const users = await readJSONFile('users.json');
    const currentUser = users.find(u => u.id === currentUserId);

    let messages = [];
    try {
      messages = await readJSONFile('messages.json');
    } catch (error) {
      messages = [];
    }

    const newMessage = {
      id: uuidv4(),
      fromUserId: currentUserId,
      fromUserName: currentUser.name,
      toUserId: recipientId,
      message: message.trim(),
      timestamp: new Date().toISOString(),
      read: false
    };

    messages.push(newMessage);
    await writeJSONFile('messages.json', messages);

    res.json({
      message: 'Message sent successfully',
      messageData: newMessage
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get messages with a specific user
export const getMessages = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { userId } = req.params;

    // Verify connection exists
    let connections = [];
    try {
      connections = await readJSONFile('connections.json');
    } catch (error) {
      connections = [];
    }

    const connection = connections.find(conn =>
      conn.status === 'accepted' &&
      ((conn.fromUserId === currentUserId && conn.toUserId === userId) ||
       (conn.fromUserId === userId && conn.toUserId === currentUserId))
    );

    if (!connection) {
      return res.status(403).json({ error: 'You are not connected with this user' });
    }

    let messages = [];
    try {
      messages = await readJSONFile('messages.json');
    } catch (error) {
      messages = [];
    }

    // Get messages between current user and target user
    const conversationMessages = messages
      .filter(msg =>
        (msg.fromUserId === currentUserId && msg.toUserId === userId) ||
        (msg.fromUserId === userId && msg.toUserId === currentUserId)
      )
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    // Mark messages as read
    const updatedMessages = messages.map(msg => {
      if (msg.toUserId === currentUserId && msg.fromUserId === userId && !msg.read) {
        return { ...msg, read: true };
      }
      return msg;
    });
    await writeJSONFile('messages.json', updatedMessages);

    res.json(conversationMessages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};