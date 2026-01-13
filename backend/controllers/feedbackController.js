import { readJSONFile, writeJSONFile } from '../utils/jsonReader.js';
import { v4 as uuidv4 } from 'uuid';

export const submitFeedback = async (req, res) => {
  try {
    const { session_id, rating, comment } = req.body;
    const userId = req.user.id;

    if (!session_id || !rating) {
      return res.status(400).json({ error: 'Session ID and rating are required' });
    }

    const feedbacks = await readJSONFile('feedback.json');
    
    const newFeedback = {
      id: uuidv4(),
      user_id: userId,
      session_id,
      rating: parseInt(rating),
      comment: comment || '',
      timestamp: new Date().toISOString()
    };

    feedbacks.push(newFeedback);
    await writeJSONFile('feedback.json', feedbacks);

    res.status(201).json({
      message: 'Feedback submitted successfully',
      feedback: newFeedback
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getFeedbackBySession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const feedbacks = await readJSONFile('feedback.json');
    const users = await readJSONFile('users.json');

    const sessionFeedbacks = feedbacks
      .filter(f => f.session_id === sessionId)
      .map(feedback => {
        const user = users.find(u => u.id === feedback.user_id);
        return {
          ...feedback,
          user_name: user ? user.name : 'Anonymous'
        };
      });

    res.json(sessionFeedbacks);
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

