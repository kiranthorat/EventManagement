import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventService } from '../services/events';
import { useAuth } from '../context/AuthContext';
import './AttendeeDashboard.css';

const AttendeeDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await eventService.getUserRegistrations();
      setRegistrations(data);
    } catch (err) {
      setError('Failed to load your registrations. Please try again.');
      console.error('Error fetching registrations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRegistration = async (registrationId) => {
    try {
      setCancellingId(registrationId);
      await eventService.cancelRegistration(registrationId);
      // Remove the cancelled registration from the list
      setRegistrations(prev => 
        prev.filter(reg => reg.id !== registrationId)
      );
    } catch (err) {
      setError('Failed to cancel registration. Please try again.');
      console.error('Error cancelling registration:', err);
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      conference: '#3498db',
      workshop: '#e74c3c',
      webinar: '#f39c12',
      concert: '#9b59b6',
      seminar: '#1abc9c',
      meetup: '#e67e22',
      other: '#95a5a6'
    };
    return colors[category] || colors.other;
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="attendee-dashboard">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>My Dashboard</h1>
          <p>Welcome back, {user?.first_name || user?.username}!</p>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
            <button onClick={() => setError(null)} className="alert-close">
              ×
            </button>
          </div>
        )}

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-number">{registrations.length}</div>
            <div className="stat-label">Registered Events</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {registrations.filter(reg => {
                const eventDate = new Date(reg.event_date);
                return eventDate > new Date();
              }).length}
            </div>
            <div className="stat-label">Upcoming Events</div>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="content-header">
            <h2>My Event Registrations</h2>
            <Link to="/" className="btn btn-primary">
              Browse More Events
            </Link>
          </div>

          {registrations.length === 0 ? (
            <div className="no-registrations">
              <div className="no-registrations-icon">📅</div>
              <h3>No registrations yet</h3>
              <p>You haven't registered for any events yet. Start exploring and register for events that interest you!</p>
              <Link to="/" className="btn btn-primary">
                Browse Events
              </Link>
            </div>
          ) : (
            <div className="registrations-grid">
              {registrations.map(registration => (
                <div key={registration.id} className="registration-card">
                  <div className="registration-header">
                    <div 
                      className="event-category"
                      style={{ backgroundColor: getCategoryColor(registration.event_category) }}
                    >
                      {registration.event_category}
                    </div>
                    <div className="registration-status">
                      <span className={`status-badge ${registration.status}`}>
                        {registration.status}
                      </span>
                    </div>
                  </div>

                  <div className="registration-content">
                    <h3 className="event-title">
                      <Link to={`/events/${registration.event}`}>
                        {registration.event_title}
                      </Link>
                    </h3>

                    <div className="event-details">
                      <div className="event-detail">
                        <span className="detail-icon">📅</span>
                        <span>{formatDate(registration.event_date)}</span>
                      </div>
                      
                      <div className="event-detail">
                        <span className="detail-icon">🕐</span>
                        <span>{formatTime(registration.event_time)}</span>
                      </div>
                      
                      <div className="event-detail">
                        <span className="detail-icon">📍</span>
                        <span>{registration.event_location}</span>
                      </div>
                    </div>

                    <div className="registration-info">
                      <div className="registration-date">
                        Registered on {formatDate(registration.registration_date)}
                      </div>
                    </div>
                  </div>

                  <div className="registration-actions">
                    <Link 
                      to={`/events/${registration.event}`} 
                      className="btn btn-primary"
                    >
                      View Details
                    </Link>
                    <button
                      onClick={() => handleCancelRegistration(registration.id)}
                      disabled={cancellingId === registration.id}
                      className="btn btn-danger"
                    >
                      {cancellingId === registration.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendeeDashboard;
