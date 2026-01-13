import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsService, sessionsService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';

const Reports = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ day: '', track: '' });
  const [availableDays, setAvailableDays] = useState([]);
  const [availableTracks, setAvailableTracks] = useState([]);

  useEffect(() => {
    if (user && user.role === 'organizer') {
      fetchAllSessions();
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role === 'organizer') {
      fetchData();
    }
  }, [user, filters]);

  const fetchAllSessions = async () => {
    try {
      const response = await sessionsService.getAll();
      const allSessions = response.data;
      
      // Extract unique days and tracks for filters
      const days = [...new Set(allSessions.map(s => s.day))].filter(Boolean).sort();
      const tracks = [...new Set(allSessions.map(s => s.track))].filter(Boolean).sort();
      setAvailableDays(days);
      setAvailableTracks(tracks);
    } catch (err) {
      console.error('Error fetching sessions for filters:', err);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [overviewResponse, sessionsResponse, analyticsResponse] = await Promise.all([
        reportsService.getOverview(),
        reportsService.getSessions(filters),
        reportsService.getAnalytics(filters)
      ]);

      setOverview(overviewResponse.data);
      setSessions(sessionsResponse.data);
      setAnalytics(analyticsResponse.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError('Failed to load reports data');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDownloadCSV = async () => {
    try {
      const response = await reportsService.downloadReport('csv');
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'conference-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error downloading CSV:', err);
      alert('Failed to download CSV report');
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await reportsService.downloadReport('pdf');
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'conference-report.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error downloading PDF:', err);
      alert('Failed to download PDF report');
    }
  };

  // Restrict access to organizers only
  if (!user || user.role !== 'organizer') {
    return null;
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading reports...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-red-50 border-red-200">
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchData}>Retry</Button>
          </div>
        </Card>
      </div>
    );
  }

  // Prepare chart data
  const chartData = sessions.map(session => ({
    name: session.title.length > 20 ? session.title.substring(0, 20) + '...' : session.title,
    'Average Rating': session.avgRating,
    'Feedback Rate': session.feedbackRate
  }));

  // Prepare rating distribution data (Pie Chart)
  const ratingData = analytics ? [
    { name: '5 Stars', value: analytics.ratingDistribution[5] || 0, color: '#10b981' },
    { name: '4 Stars', value: analytics.ratingDistribution[4] || 0, color: '#3b82f6' },
    { name: '3 Stars', value: analytics.ratingDistribution[3] || 0, color: '#f59e0b' },
    { name: '2 Stars', value: analytics.ratingDistribution[2] || 0, color: '#ef4444' },
    { name: '1 Star', value: analytics.ratingDistribution[1] || 0, color: '#6b7280' }
  ].filter(item => item.value > 0) : [];

  // Prepare sessions by track data (Pie Chart)
  const trackData = analytics ? Object.entries(analytics.sessionsByTrack || {}).map(([name, value]) => ({
    name,
    value
  })) : [];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

  // Prepare feedbacks per day data (Area Chart)
  const dayData = analytics ? Object.entries(analytics.feedbacksPerDay || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, count]) => ({
      day,
      feedbacks: count
    })) : [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
        <p className="text-gray-600">Detailed insights into sessions, feedback, and attendance</p>
      </div>

      {/* Overview Cards */}
      {overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">Total Sessions</p>
                <p className="text-4xl font-bold">{overview.totalSessions}</p>
              </div>
              <div className="text-5xl opacity-30">📅</div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm mb-1">Average Rating</p>
                <p className="text-4xl font-bold">{overview.averageRating.toFixed(1)}</p>
                <p className="text-purple-100 text-xs mt-1">⭐</p>
              </div>
              <div className="text-5xl opacity-30">⭐</div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm mb-1">Total Feedbacks</p>
                <p className="text-4xl font-bold">{overview.totalFeedbacks}</p>
              </div>
              <div className="text-5xl opacity-30">💬</div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm mb-1">Total Attendees</p>
                <p className="text-4xl font-bold">{overview.totalAttendees}</p>
              </div>
              <div className="text-5xl opacity-30">👥</div>
            </div>
          </Card>
        </div>
      )}

      {/* Filters and Download Buttons */}
      <div className="mb-6 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Filter by Day
          </label>
          <select
            name="day"
            value={filters.day}
            onChange={handleFilterChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">All Days</option>
            {availableDays.map(day => (
              <option key={day} value={day}>{day}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Filter by Track
          </label>
          <select
            name="track"
            value={filters.track}
            onChange={handleFilterChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">All Tracks</option>
            {availableTracks.map(track => (
              <option key={track} value={track}>{track}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleDownloadCSV} variant="secondary">
            📥 Download CSV
          </Button>
          <Button onClick={handleDownloadPDF} variant="secondary">
            📥 Download PDF
          </Button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Session Performance Bar Chart */}
        {sessions.length > 0 && (
          <Card className="lg:col-span-2">
            <h3 className="text-xl font-semibold mb-4">Session Performance</h3>
            <div style={{ width: '100%', height: '400px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 100 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    angle={-45}
                    textAnchor="end"
                    height={120}
                    tick={{ fontSize: 11 }}
                    interval={0}
                  />
                  <YAxis domain={[0, 'auto']} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Average Rating" fill="#3b82f6" maxBarSize={80} />
                  <Bar dataKey="Feedback Rate" fill="#10b981" maxBarSize={80} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {/* Rating Distribution Pie Chart */}
        {ratingData.length > 0 && (
          <Card>
            <h3 className="text-xl font-semibold mb-4">Rating Distribution</h3>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ratingData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {ratingData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {/* Sessions by Track Pie Chart */}
        {trackData.length > 0 && (
          <Card>
            <h3 className="text-xl font-semibold mb-4">Sessions by Track</h3>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={trackData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {trackData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {/* Feedbacks per Day Area Chart */}
        {dayData.length > 0 && (
          <Card className="lg:col-span-2">
            <h3 className="text-xl font-semibold mb-4">Feedbacks per Day</h3>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dayData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorFeedbacks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis domain={[0, 'auto']} />
                  <Tooltip />
                  <Area type="monotone" dataKey="feedbacks" stroke="#3b82f6" fillOpacity={1} fill="url(#colorFeedbacks)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Reports;
