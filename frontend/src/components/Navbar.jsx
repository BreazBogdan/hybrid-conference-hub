import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-800 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold">
            Hybrid Conference Hub
          </Link>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link 
                  to={user?.role === 'organizer' ? '/organizer/dashboard' : '/dashboard'}
                  className="hover:text-gray-300"
                >
                  Dashboard
                </Link>
                <Link to="/sessions" className="hover:text-gray-300">
                  Sessions
                </Link>
                <Link to="/map" className="hover:text-gray-300">
                  Map
                </Link>
                <Link to="/checkin" className="hover:text-gray-300">
                  Check-in
                </Link>
                <Link to="/networking" className="hover:text-gray-300">
                  Networking
                </Link>
                <Link to="/materials" className="hover:text-gray-300">
                  Materials
                </Link>
                <span className="text-gray-400">|</span>
                <NotificationBell />
                <span className="text-gray-300">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-primary-200">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

