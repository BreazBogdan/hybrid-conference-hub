import React, { useEffect, useState } from 'react';
import { sessionsService } from '../services/api';
import Card from '../components/Card';

const Program = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await sessionsService.getAll();
      const sortedSessions = response.data.sort((a, b) => {
        if (a.day !== b.day) return a.day.localeCompare(b.day);
        return a.start_time.localeCompare(b.start_time);
      });
      setSessions(sortedSessions);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      setLoading(false);
    }
  };

  const groupedByDay = sessions.reduce((acc, session) => {
    if (!acc[session.day]) {
      acc[session.day] = [];
    }
    acc[session.day].push(session);
    return acc;
  }, {});

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading program...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Conference Program</h1>

      {Object.keys(groupedByDay).length === 0 ? (
        <Card>
          <p className="text-center text-gray-600">No sessions scheduled.</p>
        </Card>
      ) : (
        Object.entries(groupedByDay).map(([day, daySessions]) => (
          <div key={day} className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-primary-600">
              Day: {day}
            </h2>
            <div className="space-y-4">
              {daySessions.map(session => (
                <Card key={session.id}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">{session.title}</h3>
                      {session.speaker && (
                        <p className="text-gray-600 mb-2">
                          Speaker: {session.speaker.name}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <span>📅 {session.day}</span>
                        <span>🕐 {session.start_time} - {session.end_time}</span>
                        <span>📍 {session.room}</span>
                        <span>📚 {session.track}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Program;

