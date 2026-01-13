import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { sessionsService } from '../services/api';
import Card from '../components/Card';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalSessions: 0,
    todaySessions: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await sessionsService.getAll();
        const sessions = response.data;
        setStats({
          totalSessions: sessions.length,
          todaySessions: sessions.filter(s => s.day === '12-15').length,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, []);

  if (user?.role === 'organizer') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Organizer Dashboard</h1>
          <p className="text-gray-600">Manage your conference and monitor activity</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">Total Sessions</p>
                <p className="text-4xl font-bold">{stats.totalSessions}</p>
              </div>
              <div className="text-5xl opacity-30">📅</div>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm mb-1">Today's Sessions</p>
                <p className="text-4xl font-bold">{stats.todaySessions}</p>
              </div>
              <div className="text-5xl opacity-30">🎯</div>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm mb-1">Active Participants</p>
                <p className="text-4xl font-bold">-</p>
              </div>
              <div className="text-5xl opacity-30">👥</div>
            </div>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="hover:shadow-xl transition-shadow">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span>⚡</span> Quick Actions
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/sessions" className="block p-3 bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors">
                  <span className="font-medium text-gray-900">Manage Sessions</span>
                  <span className="text-sm text-gray-500 block">View and edit conference sessions</span>
                </Link>
              </li>
              <li>
                <Link to="/checkin" className="block p-3 bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors">
                  <span className="font-medium text-gray-900">Check-in Scanner</span>
                  <span className="text-sm text-gray-500 block">Scan participant QR codes</span>
                </Link>
              </li>
              <li>
                <Link to="/materials" className="block p-3 bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors">
                  <span className="font-medium text-gray-900">Upload Materials</span>
                  <span className="text-sm text-gray-500 block">Add session resources</span>
                </Link>
              </li>
            </ul>
          </Card>
          <Card className="hover:shadow-xl transition-shadow">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span>📊</span> System Status
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">API Status</span>
                <span className="flex items-center gap-2 text-green-600 font-semibold">
                  <span>●</span> Online
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">Database</span>
                <span className="flex items-center gap-2 text-green-600 font-semibold">
                  <span>●</span> Connected
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Welcome back, <span className="text-primary-600">{user?.name}</span>! 👋
        </h1>
        <p className="text-gray-600 text-lg">
          Ready to explore the conference? Here's everything you need to get started.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-600 text-sm font-medium mb-1">Total Sessions</p>
              <p className="text-3xl font-bold text-blue-900">{stats.totalSessions}</p>
            </div>
            <div className="text-4xl">📚</div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-600 text-sm font-medium mb-1">Today's Sessions</p>
              <p className="text-3xl font-bold text-green-900">{stats.todaySessions}</p>
            </div>
            <div className="text-4xl">🎯</div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-600 text-sm font-medium mb-1">Your Role</p>
              <p className="text-3xl font-bold text-purple-900 capitalize">{user?.role}</p>
            </div>
            <div className="text-4xl">👤</div>
          </div>
        </Card>
      </div>

      {/* Action Cards */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Generate Badge Card */}
          <Link to="/checkin">
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border-2 border-transparent hover:border-primary-300">
              <div className="text-center">
                <div className="text-5xl mb-4">🎫</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Generate Badge</h3>
                <p className="text-gray-600 text-sm">
                  Create and download your personalized conference badge with QR code
                </p>
              </div>
            </Card>
          </Link>

          {/* View Map Card */}
          <Link to="/map">
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border-2 border-transparent hover:border-primary-300">
              <div className="text-center">
                <div className="text-5xl mb-4">🗺️</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">View Map</h3>
                <p className="text-gray-600 text-sm">
                  Explore the venue layout with our interactive map
                </p>
              </div>
            </Card>
          </Link>

          {/* Networking Card */}
          <Link to="/networking">
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border-2 border-transparent hover:border-primary-300">
              <div className="text-center">
                <div className="text-5xl mb-4">🤝</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Networking</h3>
                <p className="text-gray-600 text-sm">
                  Connect with participants who share your interests
                </p>
              </div>
            </Card>
          </Link>

          {/* Live Sessions Card */}
          <Link to="/sessions/live">
            <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border-2 border-transparent hover:border-primary-300">
              <div className="text-center">
                <div className="text-5xl mb-4">📺</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Live Sessions</h3>
                <p className="text-gray-600 text-sm">
                  Join live streaming sessions and webinars
                </p>
              </div>
            </Card>
          </Link>
        </div>
      </div>

      {/* Additional Quick Links */}
      <div className="grid md:grid-cols-2 gap-6">
        <Link to="/sessions">
          <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer bg-gradient-to-r from-primary-50 to-blue-50 border-0">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <span>📅</span> Browse Sessions
                </h3>
                <p className="text-gray-600">
                  View and filter all conference sessions by day, track, or speaker
                </p>
              </div>
              <div className="text-4xl opacity-50">→</div>
            </div>
          </Card>
        </Link>

        <Link to="/program">
          <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer bg-gradient-to-r from-green-50 to-emerald-50 border-0">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <span>📋</span> Conference Program
                </h3>
                <p className="text-gray-600">
                  See the full schedule organized by day and time
                </p>
              </div>
              <div className="text-4xl opacity-50">→</div>
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;

