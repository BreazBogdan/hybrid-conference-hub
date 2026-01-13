import { readJSONFile } from '../utils/jsonReader.js';

export const getStats = async (req, res) => {
  try {
    // Read all JSON files in parallel for efficiency
    const [users, sessions, feedbacks, checkins] = await Promise.all([
      readJSONFile('users.json'),
      readJSONFile('sessions.json'),
      readJSONFile('feedback.json'),
      readJSONFile('checkin.json')
    ]);

    // Get today's date in MM-DD format (matching session day format)
    const today = new Date();
    const todayStr = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Users statistics
    const totalUsers = users.length || 0;
    const totalOrganizers = users.filter(u => u.role === 'organizer').length || 0;
    const totalParticipants = users.filter(u => u.role === 'participant').length || 0;

    // Sessions statistics
    const totalSessions = sessions.length || 0;
    const sessionsToday = sessions.filter(s => s.day === todayStr).length || 0;
    const activeSessions = sessions.filter(s => s.status === 'live' || (!s.status && sessionsToday > 0)).length || 0;

    // Filter feedbacks to only include those for existing sessions
    const validSessionIds = new Set(sessions.map(s => s.id));
    const validFeedbacks = feedbacks.filter(f => validSessionIds.has(f.session_id));

    // Feedback statistics (only count valid feedbacks)
    const totalFeedback = validFeedbacks.length || 0;
    let averageRating = 0;
    if (totalFeedback > 0 && validFeedbacks.length > 0) {
      const totalRating = validFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0);
      averageRating = Math.round((totalRating / totalFeedback) * 10) / 10; // Round to 1 decimal
    }

    // Check-in statistics
    const totalCheckins = checkins.length || 0;
    const checkedInUsers = checkins.filter(c => c.is_checked === true).length || 0;

    // Top sessions by average rating (using valid feedbacks only)

    const sessionRatings = {};
    const sessionFeedbackCounts = {};

    validFeedbacks.forEach(feedback => {
      if (!sessionRatings[feedback.session_id]) {
        sessionRatings[feedback.session_id] = [];
        sessionFeedbackCounts[feedback.session_id] = 0;
      }
      sessionRatings[feedback.session_id].push(feedback.rating);
      sessionFeedbackCounts[feedback.session_id]++;
    });

    const topSessions = Object.keys(sessionRatings)
      .map(sessionId => {
        const ratings = sessionRatings[sessionId];
        const avgRating = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
        const session = sessions.find(s => s.id === sessionId);
        return {
          sessionId: sessionId,
          sessionTitle: session ? session.title : 'Unknown Session',
          avgRating: Math.round(avgRating * 10) / 10,
          feedbackCount: sessionFeedbackCounts[sessionId]
        };
      })
      .sort((a, b) => {
        // Sort by avgRating descending, then by feedbackCount descending
        if (b.avgRating !== a.avgRating) {
          return b.avgRating - a.avgRating;
        }
        return b.feedbackCount - a.feedbackCount;
      })
      .slice(0, 5); // Top 5 sessions

    // Build response
    const stats = {
      totalUsers,
      totalOrganizers,
      totalParticipants,
      totalSessions,
      sessionsToday,
      activeSessions,
      totalFeedback,
      averageRating,
      totalCheckins,
      checkedInUsers,
      topSessions
    };

    res.json(stats);
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
