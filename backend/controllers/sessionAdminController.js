import { readJSONFile, writeJSONFile } from '../utils/jsonReader.js';

// Helper function to convert time string (HH:MM) to minutes
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

// Helper function to check if two time ranges overlap
const timeRangesOverlap = (start1, end1, start2, end2) => {
  const start1Min = timeToMinutes(start1);
  const end1Min = timeToMinutes(end1);
  const start2Min = timeToMinutes(start2);
  const end2Min = timeToMinutes(end2);
  
  return start1Min < end2Min && start2Min < end1Min;
};

// Validate session data
const validateSessionData = (sessionData, existingSessions = [], excludeSessionId = null) => {
  const errors = [];

  // Required fields
  if (!sessionData.title || sessionData.title.trim() === '') {
    errors.push('Title is required');
  }
  if (!sessionData.day) {
    errors.push('Day is required');
  }
  if (!sessionData.start_time) {
    errors.push('Start time is required');
  }
  if (!sessionData.end_time) {
    errors.push('End time is required');
  }
  if (!sessionData.room || sessionData.room.trim() === '') {
    errors.push('Room is required');
  }
  if (!sessionData.track || sessionData.track.trim() === '') {
    errors.push('Track is required');
  }

  // Time validation
  if (sessionData.start_time && sessionData.end_time) {
    if (sessionData.start_time >= sessionData.end_time) {
      errors.push('End time must be after start time');
    }
  }

  // Room overlap validation
  if (sessionData.room && sessionData.day && sessionData.start_time && sessionData.end_time) {
    const overlapping = existingSessions.find(s => {
      // Exclude current session if updating
      if (excludeSessionId && s.id === excludeSessionId) {
        return false;
      }
      
      return (
        s.room === sessionData.room &&
        s.day === sessionData.day &&
        timeRangesOverlap(
          s.start_time,
          s.end_time,
          sessionData.start_time,
          sessionData.end_time
        )
      );
    });

    if (overlapping) {
      errors.push(`Room ${sessionData.room} is already booked at this time by "${overlapping.title}"`);
    }
  }

  return errors;
};

// Create a new session
export const createSession = async (req, res) => {
  try {
    const sessions = await readJSONFile('sessions.json');
    const speakers = await readJSONFile('speakers.json');

    const { title, speaker_name, speaker_id, day, track, room, start_time, end_time, zoom_link } = req.body;

    // Find speaker by name or ID
    let foundSpeakerId = null;
    if (speaker_name && speaker_name.trim()) {
      const speaker = speakers.find(s => s.name.toLowerCase() === speaker_name.trim().toLowerCase());
      if (speaker) {
        foundSpeakerId = speaker.id;
      } else {
        return res.status(400).json({ error: `Speaker "${speaker_name}" not found. Please use an existing speaker name.` });
      }
    } else if (speaker_id) {
      // Support legacy speaker_id for backward compatibility
      if (!speakers.find(s => s.id === speaker_id)) {
        return res.status(400).json({ error: 'Invalid speaker ID' });
      }
      foundSpeakerId = speaker_id;
    }

    const newSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: title?.trim(),
      speaker_id: foundSpeakerId,
      day,
      track: track?.trim(),
      room: room?.trim(),
      start_time,
      end_time,
      zoom_link: zoom_link || null
    };

    // Validate session data
    const validationErrors = validateSessionData(newSession, sessions);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: validationErrors.join(', ') });
    }

    sessions.push(newSession);
    const success = await writeJSONFile('sessions.json', sessions);

    if (!success) {
      return res.status(500).json({ error: 'Failed to save session' });
    }

    res.status(201).json({ 
      message: 'Session created successfully',
      session: newSession 
    });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update an existing session
export const updateSession = async (req, res) => {
  try {
    const { id } = req.params;
    const sessions = await readJSONFile('sessions.json');
    const speakers = await readJSONFile('speakers.json');

    const sessionIndex = sessions.findIndex(s => s.id === id);
    if (sessionIndex === -1) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const existingSession = sessions[sessionIndex];
    const { title, speaker_name, speaker_id, day, track, room, start_time, end_time, zoom_link } = req.body;

    // Find speaker by name or ID
    let foundSpeakerId = null;
    if (speaker_name !== undefined) {
      if (speaker_name && speaker_name.trim()) {
        const speaker = speakers.find(s => s.name.toLowerCase() === speaker_name.trim().toLowerCase());
        if (speaker) {
          foundSpeakerId = speaker.id;
        } else {
          return res.status(400).json({ error: `Speaker "${speaker_name}" not found. Please use an existing speaker name.` });
        }
      } else {
        foundSpeakerId = null;
      }
    } else if (speaker_id !== undefined) {
      // Support legacy speaker_id for backward compatibility
      if (speaker_id && !speakers.find(s => s.id === speaker_id)) {
        return res.status(400).json({ error: 'Invalid speaker ID' });
      }
      foundSpeakerId = speaker_id || null;
    } else {
      // Keep existing speaker_id if not provided
      foundSpeakerId = existingSession.speaker_id;
    }

    const updatedSession = {
      ...existingSession,
      ...(title !== undefined && { title: title?.trim() }),
      ...(foundSpeakerId !== undefined && { speaker_id: foundSpeakerId }),
      ...(day !== undefined && { day }),
      ...(track !== undefined && { track: track?.trim() }),
      ...(room !== undefined && { room: room?.trim() }),
      ...(start_time !== undefined && { start_time }),
      ...(end_time !== undefined && { end_time }),
      ...(zoom_link !== undefined && { zoom_link: zoom_link || null })
    };

    // Validate session data
    const validationErrors = validateSessionData(updatedSession, sessions, id);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: validationErrors.join(', ') });
    }

    sessions[sessionIndex] = updatedSession;
    const success = await writeJSONFile('sessions.json', sessions);

    if (!success) {
      return res.status(500).json({ error: 'Failed to update session' });
    }

    res.json({ 
      message: 'Session updated successfully',
      session: updatedSession 
    });
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete a session
export const deleteSession = async (req, res) => {
  try {
    const { id } = req.params;
    const sessions = await readJSONFile('sessions.json');

    const sessionIndex = sessions.findIndex(s => s.id === id);
    if (sessionIndex === -1) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Delete the session
    sessions.splice(sessionIndex, 1);
    const sessionSuccess = await writeJSONFile('sessions.json', sessions);

    if (!sessionSuccess) {
      return res.status(500).json({ error: 'Failed to delete session' });
    }

    // Delete associated feedback entries
    try {
      const feedbacks = await readJSONFile('feedback.json');
      const filteredFeedbacks = feedbacks.filter(f => f.session_id !== id);
      await writeJSONFile('feedback.json', filteredFeedbacks);
    } catch (feedbackError) {
      console.error('Error deleting feedback:', feedbackError);
      // Continue even if feedback deletion fails
    }

    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    console.error('Delete session error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
