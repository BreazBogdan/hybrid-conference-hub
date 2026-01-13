import { readJSONFile } from '../utils/jsonReader.js';
import { Parser } from 'json2csv';
import PDFDocument from 'pdfkit';

// Get overview statistics
export const getOverview = async (req, res) => {
  try {
    const [sessions, feedbacks, checkins] = await Promise.all([
      readJSONFile('sessions.json'),
      readJSONFile('feedback.json'),
      readJSONFile('checkin.json')
    ]);

    // Filter valid feedbacks (only for existing sessions)
    const validSessionIds = new Set(sessions.map(s => s.id));
    const validFeedbacks = feedbacks.filter(f => validSessionIds.has(f.session_id));

    const totalSessions = sessions.length || 0;
    const totalFeedbacks = validFeedbacks.length || 0;
    
    let averageRating = 0;
    if (totalFeedbacks > 0) {
      const totalRating = validFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0);
      averageRating = Math.round((totalRating / totalFeedbacks) * 10) / 10;
    }

    // Total attendees: unique users who checked in
    const uniqueAttendees = new Set(checkins.map(c => c.user_id));
    const totalAttendees = uniqueAttendees.size;

    res.json({
      totalSessions,
      averageRating,
      totalFeedbacks,
      totalAttendees
    });
  } catch (error) {
    console.error('Get overview error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get sessions report data
export const getSessions = async (req, res) => {
  try {
    const { day, track } = req.query;
    const [sessions, feedbacks, speakers, checkins] = await Promise.all([
      readJSONFile('sessions.json'),
      readJSONFile('feedback.json'),
      readJSONFile('speakers.json'),
      readJSONFile('checkin.json')
    ]);

    // Filter sessions by day and track if provided
    let filteredSessions = sessions;
    if (day) {
      filteredSessions = filteredSessions.filter(s => s.day === day);
    }
    if (track) {
      filteredSessions = filteredSessions.filter(s => s.track === track);
    }

    // Filter valid feedbacks
    const validSessionIds = new Set(sessions.map(s => s.id));
    const validFeedbacks = feedbacks.filter(f => validSessionIds.has(f.session_id));

    // Calculate total unique attendees (users who checked in)
    const uniqueAttendees = new Set(checkins.map(c => c.user_id));
    const totalUniqueAttendees = uniqueAttendees.size;

    // Process each session
    const sessionsData = filteredSessions.map(session => {
      // Get feedbacks for this session
      const sessionFeedbacks = validFeedbacks.filter(f => f.session_id === session.id);
      
      // Calculate average rating
      let avgRating = 0;
      if (sessionFeedbacks.length > 0) {
        const totalRating = sessionFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0);
        avgRating = Math.round((totalRating / sessionFeedbacks.length) * 10) / 10;
      }

      // Get unique attendees for this session (users who gave feedback)
      const sessionAttendees = new Set(sessionFeedbacks.map(f => f.user_id));
      const totalAttendees = sessionAttendees.size || 0;

      // Get speaker name
      const speaker = speakers.find(sp => sp.id === session.speaker_id);
      const speakerName = speaker ? speaker.name : 'No Speaker';

      // Calculate feedback rate (feedbacks / attendees, or 0 if no attendees)
      const feedbackRate = totalAttendees > 0 
        ? Math.round((sessionFeedbacks.length / totalAttendees) * 100) / 100
        : 0;

      return {
        sessionId: session.id,
        title: session.title,
        speaker: speakerName,
        avgRating,
        totalFeedback: sessionFeedbacks.length,
        totalAttendees,
        feedbackRate
      };
    });

    // Sort by feedback rate descending
    sessionsData.sort((a, b) => b.feedbackRate - a.feedbackRate);

    res.json(sessionsData);
  } catch (error) {
    console.error('Get sessions report error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get analytics data for charts
export const getAnalytics = async (req, res) => {
  try {
    const { day, track } = req.query;
    const [sessions, feedbacks] = await Promise.all([
      readJSONFile('sessions.json'),
      readJSONFile('feedback.json')
    ]);

    // Filter sessions by day and track if provided
    let filteredSessions = sessions;
    if (day) {
      filteredSessions = filteredSessions.filter(s => s.day === day);
    }
    if (track) {
      filteredSessions = filteredSessions.filter(s => s.track === track);
    }

    // Filter valid feedbacks (only for filtered sessions)
    const validSessionIds = new Set(filteredSessions.map(s => s.id));
    const validFeedbacks = feedbacks.filter(f => validSessionIds.has(f.session_id));

    // 1. Rating Distribution (1-5 stars)
    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    validFeedbacks.forEach(f => {
      const rating = f.rating || 0;
      if (rating >= 1 && rating <= 5) {
        ratingDistribution[rating]++;
      }
    });

    // 2. Sessions by Track (for filtered sessions)
    const sessionsByTrack = {};
    filteredSessions.forEach(s => {
      const trackName = s.track || 'Unknown';
      sessionsByTrack[trackName] = (sessionsByTrack[trackName] || 0) + 1;
    });

    // 3. Feedbacks per Day (grouped by session day, for filtered sessions)
    const feedbacksPerDay = {};
    filteredSessions.forEach(session => {
      const dayName = session.day || 'Unknown';
      const sessionFeedbacks = validFeedbacks.filter(f => f.session_id === session.id);
      feedbacksPerDay[dayName] = (feedbacksPerDay[dayName] || 0) + sessionFeedbacks.length;
    });

    res.json({
      ratingDistribution,
      sessionsByTrack,
      feedbacksPerDay
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Download report (CSV or PDF)
export const downloadReport = async (req, res) => {
  try {
    const { format } = req.query;
    const formatType = format?.toLowerCase() || 'csv';

    if (formatType !== 'csv' && formatType !== 'pdf') {
      return res.status(400).json({ error: 'Invalid format. Use csv or pdf' });
    }

    // Get sessions data (reuse getSessions logic)
    const [sessions, feedbacks, speakers, checkins] = await Promise.all([
      readJSONFile('sessions.json'),
      readJSONFile('feedback.json'),
      readJSONFile('speakers.json'),
      readJSONFile('checkin.json')
    ]);

    const validSessionIds = new Set(sessions.map(s => s.id));
    const validFeedbacks = feedbacks.filter(f => validSessionIds.has(f.session_id));

    const sessionsData = sessions.map(session => {
      const sessionFeedbacks = validFeedbacks.filter(f => f.session_id === session.id);
      
      let avgRating = 0;
      if (sessionFeedbacks.length > 0) {
        const totalRating = sessionFeedbacks.reduce((sum, f) => sum + (f.rating || 0), 0);
        avgRating = Math.round((totalRating / sessionFeedbacks.length) * 10) / 10;
      }

      const sessionAttendees = new Set(sessionFeedbacks.map(f => f.user_id));
      const totalAttendees = sessionAttendees.size || 0;

      const speaker = speakers.find(sp => sp.id === session.speaker_id);
      const speakerName = speaker ? speaker.name : 'No Speaker';

      const feedbackRate = totalAttendees > 0 
        ? Math.round((sessionFeedbacks.length / totalAttendees) * 100) / 100
        : 0;

      return {
        'Session ID': session.id,
        'Title': session.title,
        'Speaker': speakerName,
        'Day': session.day,
        'Track': session.track,
        'Room': session.room,
        'Start Time': session.start_time,
        'End Time': session.end_time,
        'Average Rating': avgRating,
        'Total Feedback': sessionFeedbacks.length,
        'Total Attendees': totalAttendees,
        'Feedback Rate': feedbackRate.toFixed(2)
      };
    });

    sessionsData.sort((a, b) => parseFloat(b['Feedback Rate']) - parseFloat(a['Feedback Rate']));

    if (formatType === 'csv') {
      const fields = [
        'Session ID',
        'Title',
        'Speaker',
        'Day',
        'Track',
        'Room',
        'Start Time',
        'End Time',
        'Average Rating',
        'Total Feedback',
        'Total Attendees',
        'Feedback Rate'
      ];
      
      const parser = new Parser({ fields });
      const csv = parser.parse(sessionsData);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=conference-report.csv');
      res.send(csv);
    } else if (formatType === 'pdf') {
      const doc = new PDFDocument();
      const filename = 'conference-report.pdf';

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
      doc.pipe(res);

      // PDF Header
      doc.fontSize(20).text('Conference Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown(2);

      // PDF Content
      sessionsData.forEach((session, index) => {
        if (index > 0) {
          doc.moveDown();
        }

        doc.fontSize(14).text(`${session.Title}`, { underline: true });
        doc.fontSize(10);
        doc.text(`Session ID: ${session['Session ID']}`);
        doc.text(`Speaker: ${session.Speaker}`);
        doc.text(`Day: ${session.Day} | Track: ${session.Track} | Room: ${session.Room}`);
        doc.text(`Time: ${session['Start Time']} - ${session['End Time']}`);
        doc.text(`Average Rating: ${session['Average Rating']} ⭐`);
        doc.text(`Total Feedback: ${session['Total Feedback']}`);
        doc.text(`Total Attendees: ${session['Total Attendees']}`);
        doc.text(`Feedback Rate: ${session['Feedback Rate']}`);
      });

      doc.end();
    }
  } catch (error) {
    console.error('Download report error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
