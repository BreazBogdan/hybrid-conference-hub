import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService, reportsService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const OrganizerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchStats = async () => {
    try {
      const response = await adminService.getStats();
      setStats(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchStats, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleCreateSession = () => {
    navigate('/sessions/manage');
  };

  const handleSendNotification = () => {
    navigate('/notifications');
  };

  const handleViewReports = () => {
    navigate('/reports');
  };

  const handleDownloadReport = async () => {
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
      console.error('Error downloading report:', err);
      alert('Failed to download report');
    }
  };

  // Prepare chart data
  const sessionsByDayData = stats?.topSessions?.map((session, index) => ({
    name: session.sessionTitle.length > 20 
      ? session.sessionTitle.substring(0, 20) + '...' 
      : session.sessionTitle,
    'Average Rating': session.avgRating,
    'Feedback Count': session.feedbackCount
  })) || [];

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard statistics...</p>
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
            <Button onClick={fetchStats}>Retry</Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Organizer Dashboard</h1>
        <p className="text-gray-600">Real-time insights and analytics for your conference</p>
      </div>

      {/* Quick Actions */}
      <div className="mb-8 flex flex-wrap gap-4">
        <Button onClick={handleCreateSession}>
          ➕ Create Session
        </Button>
        <Button onClick={handleSendNotification} variant="secondary">
          📢 Send Notification
        </Button>
        <Button onClick={handleViewReports} variant="secondary">
          📊 View Reports
        </Button>
        <Button onClick={handleDownloadReport} variant="secondary">
          📄 Download Report
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">Total Users</p>
              <p className="text-4xl font-bold">{stats.totalUsers}</p>
              <p className="text-blue-100 text-xs mt-1">
                {stats.totalParticipants} participants, {stats.totalOrganizers} organizers
              </p>
            </div>
            <div className="text-5xl opacity-30">👥</div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Total Sessions</p>
              <p className="text-4xl font-bold">{stats.totalSessions}</p>
              <p className="text-green-100 text-xs mt-1">
                {stats.sessionsToday} today, {stats.activeSessions} active
              </p>
            </div>
            <div className="text-5xl opacity-30">📅</div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm mb-1">Feedback</p>
              <p className="text-4xl font-bold">{stats.totalFeedback}</p>
              <p className="text-purple-100 text-xs mt-1">
                Avg Rating: {stats.averageRating.toFixed(1)} ⭐
              </p>
            </div>
            <div className="text-5xl opacity-30">⭐</div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm mb-1">Check-ins</p>
              <p className="text-4xl font-bold">{stats.checkedInUsers}</p>
              <p className="text-orange-100 text-xs mt-1">
                {stats.totalCheckins} total check-ins
              </p>
            </div>
            <div className="text-5xl opacity-30">✅</div>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      {stats.topSessions && stats.topSessions.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <h3 className="text-xl font-semibold mb-4">Top Rated Sessions</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={sessionsByDayData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fontSize: 12 }}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Average Rating" fill="#3b82f6" />
                <Bar dataKey="Feedback Count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <h3 className="text-xl font-semibold mb-4">Session Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sessionsByDayData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fontSize: 12 }}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Average Rating" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="Feedback Count" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {/* Top Sessions Table */}
      {stats.topSessions && stats.topSessions.length > 0 && (
        <Card>
          <h3 className="text-xl font-semibold mb-4">Top Rated Sessions</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Session
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Average Rating
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Feedback Count
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats.topSessions.map((session, index) => (
                  <tr key={session.sessionId}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {index + 1}. {session.sessionTitle}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {session.avgRating.toFixed(1)} ⭐
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        {session.feedbackCount} reviews
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Empty State */}
      {(!stats.topSessions || stats.topSessions.length === 0) && (
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-600">No session data available yet.</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default OrganizerDashboard;
