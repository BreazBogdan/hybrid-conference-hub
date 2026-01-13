import { readJSONFile } from '../utils/jsonReader.js';

export const getAllSessions = async (req, res) => {
  try {
    const sessions = await readJSONFile('sessions.json');
    const speakers = await readJSONFile('speakers.json');
    
    const sessionsWithSpeakers = sessions.map(session => {
      const speaker = speakers.find(s => s.id === session.speaker_id);
      return {
        ...session,
        speaker: speaker || null
      };
    });

    res.json(sessionsWithSpeakers);
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSessionsByFilter = async (req, res) => {
  try {
    const { day, track, speaker_id } = req.query;
    const sessions = await readJSONFile('sessions.json');
    const speakers = await readJSONFile('speakers.json');
    
    let filtered = sessions;

    if (day) {
      filtered = filtered.filter(s => s.day === day);
    }

    if (track) {
      filtered = filtered.filter(s => s.track === track);
    }

    if (speaker_id) {
      filtered = filtered.filter(s => s.speaker_id === speaker_id);
    }

    const sessionsWithSpeakers = filtered.map(session => {
      const speaker = speakers.find(s => s.id === session.speaker_id);
      return {
        ...session,
        speaker: speaker || null
      };
    });

    res.json(sessionsWithSpeakers);
  } catch (error) {
    console.error('Filter sessions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getLiveSessions = async (req, res) => {
  try {
    const sessions = await readJSONFile('sessions.json');
    const speakers = await readJSONFile('speakers.json');
    
    // Return only sessions with zoom_link
    const liveSessions = sessions
      .filter(s => s.zoom_link)
      .map(session => {
        const speaker = speakers.find(s => s.id === session.speaker_id);
        return {
          ...session,
          speaker: speaker || null
        };
      });

    res.json(liveSessions);
  } catch (error) {
    console.error('Get live sessions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

