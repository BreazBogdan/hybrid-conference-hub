import React, { useEffect, useState } from 'react';
import { sessionsService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';

const LiveSessions = () => {
  const [liveSessions, setLiveSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveSessions();
  }, []);

  const fetchLiveSessions = async () => {
    try {
      const response = await sessionsService.getLive();
      setLiveSessions(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching live sessions:', error);
      setLoading(false);
    }
  };

  const handleJoinSession = (session) => {
    // Placeholder for future Zoom integration
    alert(`This will open Zoom meeting for: ${session.title}\n\nMock Zoom Link: ${session.zoom_link}\n\nNote: This is a demo. Real Zoom integration coming soon.`);
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading live sessions...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Live Sessions</h1>
      <p className="text-gray-600 mb-6">
        Join live streaming sessions. Zoom integration coming soon.
      </p>

      {liveSessions.length === 0 ? (
        <Card>
          <p className="text-center text-gray-600">No live sessions available at the moment.</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {liveSessions.map(session => (
            <Card key={session.id} className="relative">
              <div className="absolute top-4 right-4">
                <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                  LIVE
                </span>
              </div>
              
              <h3 className="text-xl font-semibold mb-2 pr-16">{session.title}</h3>
              {session.speaker && (
                <p className="text-gray-600 mb-2">Speaker: {session.speaker.name}</p>
              )}
              <p className="text-sm text-gray-500 mb-2">
                {session.room} | {session.track}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                {session.start_time} - {session.end_time}
              </p>
              
              <Button
                onClick={() => handleJoinSession(session)}
                className="w-full"
              >
                Join Live Session
              </Button>
              
              {session.zoom_link && (
                <p className="text-xs text-gray-400 mt-2 text-center">
                  Zoom: {session.zoom_link}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default LiveSessions;

