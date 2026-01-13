import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Sessions from './pages/Sessions';
import LiveSessions from './pages/LiveSessions';
import Networking from './pages/Networking';
import Program from './pages/Program';
import Materials from './pages/Materials';
import CheckIn from './pages/CheckIn';
import Map from './pages/Map';
import Feedback from './pages/Feedback';
import OrganizerDashboard from './pages/OrganizerDashboard';
import SessionManagement from './pages/SessionManagement';
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }
  
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/sessions"
              element={
                <PrivateRoute>
                  <Sessions />
                </PrivateRoute>
              }
            />
            <Route
              path="/sessions/live"
              element={
                <PrivateRoute>
                  <LiveSessions />
                </PrivateRoute>
              }
            />
            <Route
              path="/networking"
              element={
                <PrivateRoute>
                  <Networking />
                </PrivateRoute>
              }
            />
            <Route
              path="/program"
              element={
                <PrivateRoute>
                  <Program />
                </PrivateRoute>
              }
            />
            <Route
              path="/materials"
              element={
                <PrivateRoute>
                  <Materials />
                </PrivateRoute>
              }
            />
            <Route
              path="/checkin"
              element={
                <PrivateRoute>
                  <CheckIn />
                </PrivateRoute>
              }
            />
            <Route
              path="/map"
              element={
                <PrivateRoute>
                  <Map />
                </PrivateRoute>
              }
            />
            <Route
              path="/feedback/:sessionId"
              element={
                <PrivateRoute>
                  <Feedback />
                </PrivateRoute>
              }
            />
            <Route
              path="/organizer/dashboard"
              element={
                <PrivateRoute>
                  <OrganizerDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/sessions/manage"
              element={
                <PrivateRoute>
                  <SessionManagement />
                </PrivateRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <PrivateRoute>
                  <Reports />
                </PrivateRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <PrivateRoute>
                  <Notifications />
                </PrivateRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

