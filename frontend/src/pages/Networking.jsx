import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { networkingService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';

const Networking = () => {
  const { user: contextUser } = useAuth();
  const [currentUser, setCurrentUser] = useState(contextUser);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [connectingUserId, setConnectingUserId] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingInterests, setEditingInterests] = useState([]);
  const [newInterest, setNewInterest] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [connections, setConnections] = useState([]);
  const [chatUserId, setChatUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeTab, setActiveTab] = useState('recommendations'); // 'recommendations', 'connections', 'pending'

  // Sync with context user when it changes
  useEffect(() => {
    setCurrentUser(contextUser);
  }, [contextUser]);

  useEffect(() => {
    if (currentUser) {
      fetchRecommendations();
      fetchPendingRequests();
      fetchConnections();
      // Optional: Auto-refresh every 30 seconds
      const interval = setInterval(() => {
        fetchRecommendations();
        fetchPendingRequests();
        fetchConnections();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  useEffect(() => {
    if (chatUserId) {
      fetchMessages(chatUserId);
      const interval = setInterval(() => fetchMessages(chatUserId), 3000);
      return () => clearInterval(interval);
    }
  }, [chatUserId]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await networkingService.getRecommendations();
      setRecommendations(response.data || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setError('Failed to load networking recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (targetUser) => {
    try {
      setConnectingUserId(targetUser.id);
      const response = await networkingService.connect(targetUser.id);
      setSuccessMessage(`Connection request sent to ${targetUser.name}`);
      fetchPendingRequests();
      fetchRecommendations(); // Refresh to remove from recommendations
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to send connection request';
      setError(errorMessage);
      setTimeout(() => {
        setError(null);
      }, 5000);
    } finally {
      setConnectingUserId(null);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const response = await networkingService.getPendingRequests();
      setPendingRequests(response.data || []);
    } catch (err) {
      console.error('Error fetching pending requests:', err);
    }
  };

  const fetchConnections = async () => {
    try {
      const response = await networkingService.getConnections();
      setConnections(response.data || []);
    } catch (err) {
      console.error('Error fetching connections:', err);
    }
  };

  const handleRespondToRequest = async (connectionId, action) => {
    try {
      await networkingService.respondToRequest(connectionId, action);
      setSuccessMessage(`Connection request ${action === 'accept' ? 'accepted' : 'rejected'}`);
      fetchPendingRequests();
      fetchConnections();
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err) {
      const errorMessage = err.response?.data?.error || `Failed to ${action} connection request`;
      setError(errorMessage);
      setTimeout(() => {
        setError(null);
      }, 5000);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await networkingService.getMessages(userId);
      setMessages(response.data || []);
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatUserId) return;

    try {
      await networkingService.sendMessage(chatUserId, newMessage);
      setNewMessage('');
      fetchMessages(chatUserId);
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to send message';
      setError(errorMessage);
      setTimeout(() => {
        setError(null);
      }, 5000);
    }
  };

  const openChat = (userId) => {
    setChatUserId(userId);
    fetchMessages(userId);
  };

  const handleOpenEditModal = () => {
    setEditingInterests([...(currentUser?.interests || [])]);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingInterests([]);
    setNewInterest('');
  };

  const handleAddInterest = () => {
    const trimmed = newInterest.trim();
    if (trimmed && !editingInterests.includes(trimmed)) {
      setEditingInterests([...editingInterests, trimmed]);
      setNewInterest('');
    }
  };

  const handleRemoveInterest = (interestToRemove) => {
    setEditingInterests(editingInterests.filter(i => i !== interestToRemove));
  };

  const handleSaveInterests = async () => {
    try {
      setIsSaving(true);
      setError(null);
      const response = await networkingService.updateInterests(editingInterests);
      
      if (response.data && response.data.user) {
        const updatedUser = response.data.user;
        // Update local state
        setCurrentUser(updatedUser);
        // Update localStorage to persist the changes
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem('user', JSON.stringify({ ...storedUser, interests: updatedUser.interests }));
        
        setSuccessMessage('Interests updated successfully! Recommendations will refresh shortly.');
        handleCloseEditModal();
        // Refresh recommendations after a short delay
        setTimeout(() => {
          fetchRecommendations();
        }, 500);
        setTimeout(() => {
          setSuccessMessage(null);
        }, 5000);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to update interests';
      setError(errorMessage);
      setTimeout(() => {
        setError(null);
      }, 5000);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading networking recommendations...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Networking Hub</h1>
        <p className="text-gray-600">Find participants and speakers with shared interests</p>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* User Profile Summary */}
      {currentUser && (
        <Card className="mb-8 bg-gradient-to-r from-primary-50 to-primary-100 border-primary-200">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-2xl font-bold text-gray-900">{currentUser.name}</h2>
                <Button
                  onClick={handleOpenEditModal}
                  className="bg-primary-600 text-white hover:bg-primary-700 border-0"
                >
                  Edit Interests
                </Button>
              </div>
              <p className="text-gray-600 mb-3 capitalize">{currentUser.role}</p>
              {currentUser.interests && currentUser.interests.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {currentUser.interests.map((interest, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No interests specified. Add interests to find better matches.</p>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Tabs */}
      <div className="mb-6 flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('recommendations')}
          className={`pb-3 px-4 font-semibold ${
            activeTab === 'recommendations'
              ? 'text-primary-600 border-b-2 border-primary-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Recommendations
        </button>
        {pendingRequests.length > 0 && (
          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-3 px-4 font-semibold relative ${
              activeTab === 'pending'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Pending Requests
            <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
              {pendingRequests.length}
            </span>
          </button>
        )}
        <button
          onClick={() => setActiveTab('connections')}
          className={`pb-3 px-4 font-semibold ${
            activeTab === 'connections'
              ? 'text-primary-600 border-b-2 border-primary-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          My Connections ({connections.length})
        </button>
      </div>

      {/* Recommended Connections */}
      {activeTab === 'recommendations' && (
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Recommended Connections</h2>
        {recommendations.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🤝</div>
              <p className="text-gray-600 text-lg mb-2">No matches found</p>
              <p className="text-gray-500">Add more interests in your profile to discover connections</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((recommendedUser) => (
              <Card
                key={recommendedUser.id}
                className="hover:shadow-xl transition-shadow duration-300 border-0 bg-white"
              >
                <div className="flex flex-col h-full">
                  {/* Header with Match Score */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {recommendedUser.name}
                      </h3>
                      <p className="text-gray-600 text-sm capitalize">{recommendedUser.role}</p>
                    </div>
                    <div className="ml-4">
                      <div className="bg-primary-600 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                        {recommendedUser.match_score}
                      </div>
                      <p className="text-xs text-gray-500 text-center mt-1">Match</p>
                    </div>
                  </div>

                  {/* Common Interests */}
                  {recommendedUser.common_interests && recommendedUser.common_interests.length > 0 && (
                    <div className="mb-4 flex-1">
                      <p className="text-sm font-medium text-gray-700 mb-2">Common Interests:</p>
                      <div className="flex flex-wrap gap-2">
                        {recommendedUser.common_interests.map((interest, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* All Interests (if different from common) */}
                  {recommendedUser.interests && recommendedUser.interests.length > recommendedUser.common_interests.length && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">All Interests:</p>
                      <div className="flex flex-wrap gap-2">
                        {recommendedUser.interests.map((interest, index) => (
                          <span
                            key={index}
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                              recommendedUser.common_interests?.includes(interest)
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Connect Button */}
                  <div className="mt-auto pt-4 border-t border-gray-200">
                    <Button
                      onClick={() => handleConnect(recommendedUser)}
                      disabled={connectingUserId === recommendedUser.id}
                      className="w-full"
                    >
                      {connectingUserId === recommendedUser.id ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Connecting...
                        </span>
                      ) : (
                        'Connect'
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
      )}

      {/* Pending Requests */}
      {activeTab === 'pending' && (
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Pending Connection Requests</h2>
          {pendingRequests.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <div className="text-5xl mb-4">📩</div>
                <p className="text-gray-600 text-lg">No pending requests</p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pendingRequests.map((request) => (
                <Card key={request.connectionId} className="hover:shadow-xl transition-shadow border-0 bg-white">
                  <div className="flex flex-col">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{request.fromUserName}</h3>
                    <p className="text-gray-600 text-sm capitalize mb-4">{request.fromUserRole}</p>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleRespondToRequest(request.connectionId, 'accept')}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        Accept
                      </Button>
                      <Button
                        onClick={() => handleRespondToRequest(request.connectionId, 'reject')}
                        className="flex-1 bg-red-600 hover:bg-red-700"
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Connections */}
      {activeTab === 'connections' && (
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">My Connections</h2>
          {connections.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <div className="text-5xl mb-4">🤝</div>
                <p className="text-gray-600 text-lg">No connections yet</p>
                <p className="text-gray-500">Accept connection requests to start chatting</p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {connections.map((connection) => (
                <Card key={connection.connectionId} className="hover:shadow-xl transition-shadow border-0 bg-white">
                  <div className="flex flex-col">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{connection.name}</h3>
                    <p className="text-gray-600 text-sm capitalize mb-3">{connection.role}</p>
                    {connection.interests && connection.interests.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {connection.interests.slice(0, 3).map((interest, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    )}
                    <Button
                      onClick={() => openChat(connection.userId)}
                      className="w-full bg-primary-600 hover:bg-primary-700"
                    >
                      💬 Chat
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Chat Modal */}
      {chatUserId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl h-[600px] flex flex-col">
            <div className="flex items-center justify-between mb-4 pb-4 border-b">
              <h2 className="text-2xl font-bold text-gray-900">
                {connections.find(c => c.userId === chatUserId)?.name || 'Chat'}
              </h2>
              <button
                onClick={() => {
                  setChatUserId(null);
                  setMessages([]);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto mb-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  No messages yet. Start the conversation!
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.fromUserId === currentUser?.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        msg.fromUserId === currentUser?.id
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-200 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{msg.message}</p>
                      <p className={`text-xs mt-1 ${msg.fromUserId === currentUser?.id ? 'text-primary-100' : 'text-gray-500'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <Button type="submit" className="bg-primary-600 hover:bg-primary-700">
                Send
              </Button>
            </form>
          </Card>
        </div>
      )}

      {/* Edit Interests Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Edit Interests</h2>
              <button
                onClick={handleCloseEditModal}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                ×
              </button>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Add New Interest
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddInterest();
                    }
                  }}
                  placeholder="e.g., Technology, AI, Web Development"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <Button
                  onClick={handleAddInterest}
                  disabled={!newInterest.trim()}
                  className="bg-primary-600 hover:bg-primary-700"
                >
                  Add
                </Button>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-bold mb-3">
                Your Interests ({editingInterests.length})
              </label>
              {editingInterests.length === 0 ? (
                <p className="text-gray-500 text-sm py-4 text-center border-2 border-dashed border-gray-300 rounded-lg">
                  No interests added yet. Add some above!
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {editingInterests.map((interest, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
                    >
                      {interest}
                      <button
                        onClick={() => handleRemoveInterest(interest)}
                        className="ml-2 text-primary-600 hover:text-primary-800 font-bold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleCloseEditModal}
                disabled={isSaving}
                className="flex-1 bg-gray-200 text-gray-800 hover:bg-gray-300"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveInterests}
                disabled={isSaving}
                className="flex-1 bg-primary-600 hover:bg-primary-700"
              >
                {isSaving ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </span>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Networking;
