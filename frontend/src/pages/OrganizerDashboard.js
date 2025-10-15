import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventService } from '../services/events';
import { useAuth } from '../context/AuthContext';
import './OrganizerDashboard.css';

const OrganizerDashboard = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await eventService.getOrganizerEvents();
      setEvents(data);
    } catch (err) {
      setError('Failed to load your events. Please try again.');
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    try {
      setDeletingId(eventId);
      await eventService.deleteEvent(eventId);
      // Remove the deleted event from the list
      setEvents(prev => prev.filter(event => event.id !== eventId));
    } catch (err) {
      setError('Failed to delete event. Please try again.');
      console.error('Error deleting event:', err);
    } finally {
      setDeletingId(null);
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

  const getTotalRegistrations = () => {
    return events.reduce((total, event) => total + event.registration_count, 0);
  };

  const getUpcomingEvents = () => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate > new Date();
    }).length;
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
    <div className="organizer-dashboard">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Organizer Dashboard</h1>
          <p>Manage your events and track registrations</p>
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
            <div className="stat-number">{events.length}</div>
            <div className="stat-label">Total Events</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{getUpcomingEvents()}</div>
            <div className="stat-label">Upcoming Events</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{getTotalRegistrations()}</div>
            <div className="stat-label">Total Registrations</div>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="content-header">
            <h2>My Events</h2>
            <Link to="/create-event" className="btn btn-primary">
              Create New Event
            </Link>
          </div>

          {events.length === 0 ? (
            <div className="no-events">
              <div className="no-events-icon">🎉</div>
              <h3>No events yet</h3>
              <p>You haven't created any events yet. Start by creating your first event!</p>
              <Link to="/create-event" className="btn btn-primary">
                Create Your First Event
              </Link>
            </div>
          ) : (
            <div className="events-grid">
              {events.map(event => (
                <div key={event.id} className="event-card">
                  <div className="event-header">
                    <div 
                      className="event-category"
                      style={{ backgroundColor: getCategoryColor(event.category) }}
                    >
                      {event.category}
                    </div>
                    <div className="event-seats">
                      {event.available_seats} / {event.total_seats} seats
                    </div>
                  </div>

                  <div className="event-content">
                    <h3 className="event-title">
                      <Link to={`/events/${event.id}`}>
                        {event.title}
                      </Link>
                    </h3>

                    <div className="event-details">
                      <div className="event-detail">
                        <span className="detail-icon">📅</span>
                        <span>{formatDate(event.date)}</span>
                      </div>
                      
                      <div className="event-detail">
                        <span className="detail-icon">🕐</span>
                        <span>{formatTime(event.time)}</span>
                      </div>
                      
                      <div className="event-detail">
                        <span className="detail-icon">📍</span>
                        <span>{event.location}</span>
                      </div>
                    </div>

                    <div className="event-stats">
                      <div className="registration-count">
                        {event.registration_count} registered
                      </div>
                      <div className="event-created">
                        Created {formatDate(event.created_at)}
                      </div>
                    </div>
                  </div>

                  <div className="event-actions">
                    <Link 
                      to={`/events/${event.id}`} 
                      className="btn btn-primary"
                    >
                      View Details
                    </Link>
                    <Link 
                      to={`/events/${event.id}/edit`} 
                      className="btn btn-success"
                    >
                      Edit Event
                    </Link>
                    <Link 
                      to={`/events/${event.id}/registrations`} 
                      className="btn btn-secondary"
                    >
                      View Registrations
                    </Link>
                    <button
                      onClick={() => handleDeleteEvent(event.id)}
                      disabled={deletingId === event.id}
                      className="btn btn-danger"
                    >
                      {deletingId === event.id ? 'Deleting...' : 'Delete'}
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

export default OrganizerDashboard;
