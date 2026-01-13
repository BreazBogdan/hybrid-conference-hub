import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sessionsService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';

const Sessions = () => {
  const [sessions, setSessions] = useState([]);
  const [filteredSessions, setFilteredSessions] = useState([]);
  const [filters, setFilters] = useState({
    day: '',
    track: '',
    speaker_id: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, sessions]);

  const fetchSessions = async () => {
    try {
      const response = await sessionsService.getAll();
      setSessions(response.data);
      setFilteredSessions(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...sessions];

    if (filters.day) {
      filtered = filtered.filter(s => s.day === filters.day);
    }
    if (filters.track) {
      filtered = filtered.filter(s => s.track === filters.track);
    }
    if (filters.speaker_id) {
      filtered = filtered.filter(s => String(s.speaker_id) === String(filters.speaker_id));
    }

    setFilteredSessions(filtered);
  };

  const uniqueDays = [...new Set(sessions.map(s => s.day))];
  const uniqueTracks = [...new Set(sessions.map(s => s.track))];
  // Get unique speakers by speaker_id to avoid duplicates
  const uniqueSpeakers = Array.from(
    new Map(
      sessions
        .filter(s => s.speaker && s.speaker_id)
        .map(session => [session.speaker_id, { id: session.speaker_id, name: session.speaker.name }])
    ).values()
  );

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Sessions</h1>
        <Link to="/sessions/live">
          <Button>Live Sessions</Button>
        </Link>
      </div>

      <Card className="mb-6">
        <h3 className="text-lg font-semibold mb-4">Filters</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Day</label>
            <select
              value={filters.day}
              onChange={(e) => setFilters({ ...filters, day: e.target.value })}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="">All Days</option>
              {uniqueDays.map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Track</label>
            <select
              value={filters.track}
              onChange={(e) => setFilters({ ...filters, track: e.target.value })}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="">All Tracks</option>
              {uniqueTracks.map(track => (
                <option key={track} value={track}>{track}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Speaker</label>
            <select
              value={filters.speaker_id}
              onChange={(e) => setFilters({ ...filters, speaker_id: e.target.value })}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="">All Speakers</option>
              {uniqueSpeakers.map(speaker => (
                <option key={speaker.id} value={speaker.id}>
                  {speaker.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Button
          onClick={() => setFilters({ day: '', track: '', speaker_id: '' })}
          variant="secondary"
          className="mt-4"
        >
          Clear Filters
        </Button>
      </Card>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSessions.map(session => (
          <Card key={session.id}>
            <h3 className="text-xl font-semibold mb-2">{session.title}</h3>
            {session.speaker && (
              <p className="text-gray-600 mb-2">Speaker: {session.speaker.name}</p>
            )}
            <p className="text-sm text-gray-500 mb-2">
              {session.day} | {session.start_time} - {session.end_time}
            </p>
            <p className="text-sm text-gray-500 mb-2">
              {session.room} | {session.track}
            </p>
            <Link to={`/feedback/${session.id}`}>
              <Button variant="secondary" className="mt-4 w-full">
                View Feedback
              </Button>
            </Link>
          </Card>
        ))}
      </div>

      {filteredSessions.length === 0 && (
        <Card>
          <p className="text-center text-gray-600">No sessions found matching your filters.</p>
        </Card>
      )}
    </div>
  );
};

export default Sessions;

