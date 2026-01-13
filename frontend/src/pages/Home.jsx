import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { sessionsService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalSessions: 0,
    liveSessions: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await sessionsService.getAll();
      const sessions = response.data || [];
      const now = new Date();
      
      // Calculate stats
      const totalSessions = sessions.length;
      
      setStats({
        totalSessions,
        liveSessions: sessions.filter(s => s.zoom_link).length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetStarted = () => {
    if (user) {
      navigate(user.role === 'organizer' ? '/organizer/dashboard' : '/dashboard');
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Hybrid Conference Hub
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8">
              Your gateway to seamless hybrid conference experiences
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleGetStarted}
                className="text-lg px-8 py-4 bg-white text-primary-600 hover:bg-gray-100 font-semibold rounded transition-colors"
              >
                {user ? 'Go to Dashboard' : 'Get Started'}
              </button>
              {!user && (
                <Button 
                  onClick={() => navigate('/login')}
                  variant="secondary"
                  className="text-lg px-8 py-4 bg-primary-500 hover:bg-primary-400 text-white border-0"
                >
                  Sign In
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Bar */}
      {!loading && (
        <div className="container mx-auto px-4 -mt-10 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="text-center shadow-xl border-0 bg-white">
              <div className="text-4xl font-bold text-primary-600 mb-2">{stats.totalSessions}</div>
              <div className="text-gray-600 font-medium">Total Sessions</div>
            </Card>
            <Card className="text-center shadow-xl border-0 bg-white">
              <div className="text-4xl font-bold text-orange-600 mb-2">{stats.liveSessions}</div>
              <div className="text-gray-600 font-medium">Live Sessions</div>
            </Card>
          </div>
        </div>
      )}

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Everything You Need for Your Conference
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            A comprehensive platform designed to enhance both onsite and online participant experiences
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {/* Sessions Card */}
          <Card className="hover:shadow-xl transition-shadow duration-300 border-0 bg-white">
            <div className="flex flex-col items-center text-center">
              <div className="bg-blue-100 rounded-full p-4 mb-4">
                <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Sessions</h3>
              <p className="text-gray-600 mb-6">
                Browse and filter conference sessions by day, track, or speaker. Access detailed information and join live streams.
              </p>
              {user && (
                <Link to="/sessions" className="text-primary-600 font-semibold hover:text-primary-700">
                  Explore Sessions →
                </Link>
              )}
            </div>
          </Card>

          {/* Interactive Map Card */}
          <Card className="hover:shadow-xl transition-shadow duration-300 border-0 bg-white">
            <div className="flex flex-col items-center text-center">
              <div className="bg-green-100 rounded-full p-4 mb-4">
                <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Interactive Map</h3>
              <p className="text-gray-600 mb-6">
                Explore the venue with our interactive 2D map. Find rooms, facilities, and navigate with ease using zoom and pan.
              </p>
              {user && (
                <Link to="/map" className="text-primary-600 font-semibold hover:text-primary-700">
                  View Map →
                </Link>
              )}
            </div>
          </Card>

          {/* Networking Card */}
          <Card className="hover:shadow-xl transition-shadow duration-300 border-0 bg-white">
            <div className="flex flex-col items-center text-center">
              <div className="bg-orange-100 rounded-full p-4 mb-4">
                <svg className="w-12 h-12 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Networking</h3>
              <p className="text-gray-600 mb-6">
                Connect with other participants based on shared interests. Build meaningful connections at the conference.
              </p>
              {user && (
                <Link to="/networking" className="text-primary-600 font-semibold hover:text-primary-700">
                  Start Networking →
                </Link>
              )}
            </div>
          </Card>

          {/* Check-in Card */}
          <Card className="hover:shadow-xl transition-shadow duration-300 border-0 bg-white">
            <div className="flex flex-col items-center text-center">
              <div className="bg-purple-100 rounded-full p-4 mb-4">
                <svg className="w-12 h-12 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Check-in</h3>
              <p className="text-gray-600 mb-6">
                Generate your QR code and personalized badge. Fast and seamless check-in process for all attendees.
              </p>
              {user && (
                <Link to="/checkin" className="text-primary-600 font-semibold hover:text-primary-700">
                  Check In →
                </Link>
              )}
            </div>
          </Card>

          {/* Materials Card */}
          <Card className="hover:shadow-xl transition-shadow duration-300 border-0 bg-white">
            <div className="flex flex-col items-center text-center">
              <div className="bg-indigo-100 rounded-full p-4 mb-4">
                <svg className="w-12 h-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Materials</h3>
              <p className="text-gray-600 mb-6">
                Access session materials, slides, documents, and resources. Download everything you need for the conference.
              </p>
              {user && (
                <Link to="/materials" className="text-primary-600 font-semibold hover:text-primary-700">
                  View Materials →
                </Link>
              )}
            </div>
          </Card>

          {/* Feedback Card */}
          <Card className="hover:shadow-xl transition-shadow duration-300 border-0 bg-white">
            <div className="flex flex-col items-center text-center">
              <div className="bg-pink-100 rounded-full p-4 mb-4">
                <svg className="w-12 h-12 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Feedback</h3>
              <p className="text-gray-600 mb-6">
                Share your thoughts and rate sessions. Your feedback helps improve future conferences and events.
              </p>
              {user && (
                <Link to="/sessions" className="text-primary-600 font-semibold hover:text-primary-700">
                  Give Feedback →
                </Link>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      {!user && (
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Join thousands of participants and organizers already using Hybrid Conference Hub
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => navigate('/register')}
                className="text-lg px-8 py-4 bg-white text-primary-600 hover:bg-primary-50 font-semibold"
              >
                Create Account
              </Button>
              <Button 
                onClick={() => navigate('/login')}
                variant="secondary"
                className="text-lg px-8 py-4 bg-primary-500 hover:bg-primary-400 text-white border-0"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Section */}
      <div className="bg-gray-800 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="text-white text-lg font-bold mb-4">Hybrid Conference Hub</h4>
              <p className="text-gray-400">
                Your comprehensive platform for seamless hybrid conference experiences.
              </p>
            </div>
            <div>
              <h4 className="text-white text-lg font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                {user && (
                  <>
                    <li><Link to="/sessions" className="hover:text-white">Sessions</Link></li>
                    <li><Link to="/map" className="hover:text-white">Map</Link></li>
                    <li><Link to="/networking" className="hover:text-white">Networking</Link></li>
                  </>
                )}
              </ul>
            </div>
            <div>
              <h4 className="text-white text-lg font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Documentation</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; {new Date().getFullYear()} Hybrid Conference Hub. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
