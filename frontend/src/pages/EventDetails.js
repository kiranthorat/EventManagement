import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService } from '../services/events';
import { useAuth } from '../context/AuthContext';
import './EventDetails.css';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState(null);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const eventData = await eventService.getEvent(id);
      setEvent(eventData);
      
      // Check if user is already registered
      if (isAuthenticated) {
        checkRegistrationStatus();
      }
    } catch (err) {
      setError('Failed to load event details. Please try again.');
      console.error('Error fetching event:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkRegistrationStatus = async () => {
    try {
      const registrations = await eventService.getUserRegistrations();
      const userRegistration = registrations.find(reg => reg.event === parseInt(id));
      setRegistrationStatus(userRegistration);
    } catch (err) {
      console.error('Error checking registration status:', err);
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setIsRegistering(true);
      await eventService.registerForEvent(id);
      setRegistrationStatus({ status: 'confirmed' });
      // Refresh event data to update available seats
      await fetchEventDetails();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to register for event. Please try again.');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!registrationStatus) return;

    try {
      setIsRegistering(true);
      await eventService.cancelRegistration(registrationStatus.id);
      setRegistrationStatus(null);
      // Refresh event data to update available seats
      await fetchEventDetails();
    } catch (err) {
      setError('Failed to cancel registration. Please try again.');
    } finally {
      setIsRegistering(false);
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
      <div className="event-details-loading">
        <div className="loading-spinner"></div>
        <p>Loading event details...</p>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="event-details-error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/')} className="btn btn-primary">
          Back to Home
        </button>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="event-details-error">
        <h2>Event Not Found</h2>
        <p>The event you're looking for doesn't exist.</p>
        <button onClick={() => navigate('/')} className="btn btn-primary">
          Back to Home
        </button>
      </div>
    );
  }

  const canRegister = isAuthenticated && 
                     user?.role === 'attendee' && 
                     !registrationStatus && 
                     event.available_seats > 0;

  const isRegistered = registrationStatus?.status === 'confirmed';

  return (
    <div className="event-details">
      <div className="event-details-container">
        <div className="event-header">
          <div className="event-category-badge">
            <span 
              className="category-badge"
              style={{ backgroundColor: getCategoryColor(event.category) }}
            >
              {event.category}
            </span>
          </div>
          
          <h1 className="event-title">{event.title}</h1>
          
          <div className="event-organizer">
            <span className="organizer-label">Organized by:</span>
            <span className="organizer-name">{event.organizer_name}</span>
            <span className="organizer-email">({event.organizer_email})</span>
          </div>
        </div>

        <div className="event-content">
          <div className="event-main">
            <div className="event-description">
              <h3>About this Event</h3>
              <p>{event.description}</p>
            </div>

            <div className="event-info">
              <div className="info-item">
                <span className="info-icon">📅</span>
                <div className="info-content">
                  <span className="info-label">Date</span>
                  <span className="info-value">{formatDate(event.date)}</span>
                </div>
              </div>

              <div className="info-item">
                <span className="info-icon">🕐</span>
                <div className="info-content">
                  <span className="info-label">Time</span>
                  <span className="info-value">{formatTime(event.time)}</span>
                </div>
              </div>

              <div className="info-item">
                <span className="info-icon">📍</span>
                <div className="info-content">
                  <span className="info-label">Location</span>
                  <span className="info-value">{event.location}</span>
                </div>
              </div>

              <div className="info-item">
                <span className="info-icon">👥</span>
                <div className="info-content">
                  <span className="info-label">Seats Available</span>
                  <span className="info-value">
                    {event.available_seats} / {event.total_seats}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="event-sidebar">
            <div className="registration-card">
              <h3>Registration</h3>
              
              {error && (
                <div className="alert alert-error">
                  {error}
                </div>
              )}

              {isRegistered ? (
                <div className="registration-status">
                  <div className="status-success">
                    <span className="status-icon">✅</span>
                    <span className="status-text">You are registered for this event</span>
                  </div>
                  <button
                    onClick={handleCancelRegistration}
                    disabled={isRegistering}
                    className="btn btn-danger"
                  >
                    {isRegistering ? 'Cancelling...' : 'Cancel Registration'}
                  </button>
                </div>
              ) : event.available_seats <= 0 ? (
                <div className="registration-status">
                  <div className="status-error">
                    <span className="status-icon">❌</span>
                    <span className="status-text">Event is full</span>
                  </div>
                </div>
              ) : !isAuthenticated ? (
                <div className="registration-status">
                  <p>Please log in to register for this event.</p>
                  <button
                    onClick={() => navigate('/login')}
                    className="btn btn-primary"
                  >
                    Login to Register
                  </button>
                </div>
              ) : user?.role !== 'attendee' ? (
                <div className="registration-status">
                  <p>Only attendees can register for events.</p>
                </div>
              ) : (
                <div className="registration-status">
                  <button
                    onClick={handleRegister}
                    disabled={isRegistering}
                    className="btn btn-success"
                  >
                    {isRegistering ? 'Registering...' : 'Register for Event'}
                  </button>
                </div>
              )}

              <div className="registration-stats">
                <div className="stat">
                  <span className="stat-number">{event.registration_count}</span>
                  <span className="stat-label">Registered</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{event.available_seats}</span>
                  <span className="stat-label">Available</span>
                </div>
              </div>
            </div>

            {user?.role === 'organizer' && user?.id === event.organizer && (
              <div className="organizer-actions">
                <h3>Organizer Actions</h3>
                <button
                  onClick={() => navigate(`/events/${event.id}/registrations`)}
                  className="btn btn-primary"
                >
                  View Registrations
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
