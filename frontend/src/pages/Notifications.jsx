import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { notificationsService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import { Navigate } from 'react-router-dom';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    target: 'all'
  });
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      if (user.role === 'organizer') {
        fetchUsers();
      }
      const interval = setInterval(fetchNotifications, 15000); // Refresh every 15 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      // We'll need to create an endpoint or use sessionsService to get users
      // For now, we'll skip this and only show role-based targets
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      if (!user?.id) return;

      const response = await notificationsService.getByUser(user.id);
      setNotifications(response.data || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await notificationsService.send(formData);
      setSuccessMessage('Notification sent successfully!');
      setFormData({ title: '', message: '', target: 'all' });
      fetchNotifications();
      
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to send notification';
      setError(errorMessage);
      setTimeout(() => {
        setError(null);
      }, 5000);
    }
  };

  if (loading && notifications.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading notifications...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Notifications</h1>
        <p className="text-gray-600">Manage and view your notifications</p>
      </div>

      {/* Send Notification Form (Organizer Only) */}
      {user && user.role === 'organizer' && (
        <Card className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Send Notification</h2>
          {successMessage && (
            <div className="mb-4 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
              {successMessage}
            </div>
          )}
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter notification title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message *
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter notification message"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Audience *
              </label>
              <select
                name="target"
                value={formData.target}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">All Users</option>
                <option value="role:participant">All Participants</option>
                <option value="role:organizer">All Organizers</option>
              </select>
            </div>

            <div className="pt-4">
              <Button type="submit">
                Send Notification
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Notification Center */}
      <Card>
        <h2 className="text-2xl font-semibold mb-4">Notification Center</h2>
        {notifications.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No notifications yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className="border-b border-gray-200 pb-4 last:border-b-0 last:pb-0"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {notification.title}
                    </h3>
                    <p className="text-gray-600 mb-2">{notification.message}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>From: {notification.sentBy}</span>
                      <span>
                        {new Date(notification.timestamp).toLocaleString()}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {notification.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default Notifications;
