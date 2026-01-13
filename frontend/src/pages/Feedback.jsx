import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { feedbackService, sessionsService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';

const Feedback = () => {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const [session, setSession] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [sessionId]);

  const fetchData = async () => {
    try {
      const [sessionRes, feedbacksRes] = await Promise.all([
        sessionsService.getAll(),
        feedbackService.getBySession(sessionId),
      ]);

      const foundSession = sessionRes.data.find(s => s.id === sessionId);
      setSession(foundSession);
      setFeedbacks(feedbacksRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await feedbackService.submit(sessionId, rating, comment);
      setComment('');
      setRating(5);
      fetchData(); // Refresh feedbacks
      alert('Feedback submitted successfully!');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (value, interactive = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && setRating(star)}
            className={star <= value ? 'text-yellow-400' : 'text-gray-300'}
            disabled={!interactive}
          >
            ★
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <p className="text-center text-gray-600">Session not found.</p>
        </Card>
      </div>
    );
  }

  const averageRating =
    feedbacks.length > 0
      ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length
      : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Feedback</h1>

      <Card className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">{session.title}</h2>
        {session.speaker && (
          <p className="text-gray-600 mb-2">Speaker: {session.speaker.name}</p>
        )}
        <p className="text-sm text-gray-500">
          {session.day} | {session.start_time} - {session.end_time} | {session.room}
        </p>
        {feedbacks.length > 0 && (
          <div className="mt-4 flex items-center gap-4">
            <span className="text-2xl font-bold">{averageRating.toFixed(1)}</span>
            {renderStars(Math.round(averageRating))}
            <span className="text-gray-500">({feedbacks.length} reviews)</span>
          </div>
        )}
      </Card>

      <Card className="mb-6">
        <h3 className="text-xl font-semibold mb-4">Submit Your Feedback</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2">Rating</label>
            {renderStars(rating, true)}
            <p className="text-sm text-gray-500 mt-1">{rating} out of 5 stars</p>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2">Comment</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Share your thoughts about this session..."
            />
          </div>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </form>
      </Card>

      <div>
        <h3 className="text-xl font-semibold mb-4">All Feedback</h3>
        {feedbacks.length === 0 ? (
          <Card>
            <p className="text-center text-gray-600">No feedback yet. Be the first to review!</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {feedbacks.map((feedback) => (
              <Card key={feedback.id}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold">{feedback.user_name || 'Anonymous'}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(feedback.timestamp).toLocaleString()}
                    </p>
                  </div>
                  {renderStars(feedback.rating)}
                </div>
                {feedback.comment && (
                  <p className="text-gray-700 mt-2">{feedback.comment}</p>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Feedback;

