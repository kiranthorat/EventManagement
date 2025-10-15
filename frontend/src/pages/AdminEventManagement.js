import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/admin';
import { useAuth } from '../context/AuthContext';
import './AdminEventManagement.css';

const AdminEventManagement = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventRegistrations, setEventRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registrationsLoading, setRegistrationsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getEvents();
      setEvents(data);
    } catch (err) {
      setError('Failed to load events. Please try again.');
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventRegistrations = async (eventId) => {
    try {
      setRegistrationsLoading(true);
      const data = await adminService.getEventRegistrations(eventId);
      setEventRegistrations(data);
    } catch (err) {
      setError('Failed to load event registrations. Please try again.');
      console.error('Error fetching registrations:', err);
    } finally {
      setRegistrationsLoading(false);
    }
  };

  const handleEventSelect = (event) => {
    setSelectedEvent(event);
    fetchEventRegistrations(event.id);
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

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Loading event management...</p>
      </div>
    );
  }

  return (
    <div className="admin-event-management">
      <div className="management-container">
        <div className="management-header">
          <h1>Event Management</h1>
          <p>View and manage all events and their registrations</p>
          <Link to="/admin" className="btn btn-secondary">
            ← Back to Admin Dashboard
          </Link>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
            <button onClick={() => setError(null)} className="alert-close">
              ×
            </button>
          </div>
        )}

        <div className="management-content">
          <div className="events-panel">
            <div className="panel-header">
              <h3>All Events ({events.length})</h3>
              <button onClick={fetchEvents} className="btn btn-sm btn-secondary">
                Refresh
              </button>
            </div>

            {events.length === 0 ? (
              <div className="no-events">
                <p>No events found</p>
              </div>
            ) : (
              <div className="events-list">
                {events.map(event => (
                  <div 
                    key={event.id} 
                    className={`event-item ${selectedEvent?.id === event.id ? 'selected' : ''}`}
                    onClick={() => handleEventSelect(event)}
                  >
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
                      <h4 className="event-title">{event.title}</h4>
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
                      <div className="event-meta">
                        <span className="organizer">Organizer: {event.organizer_name}</span>
                        <span className="registrations">{event.registration_count} registered</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="details-panel">
            {selectedEvent ? (
              <div className="event-details-panel">
                <div className="panel-header">
                  <h3>Event Details</h3>
                </div>

                <div className="event-detail-card">
                  <div className="detail-section">
                    <h4>{selectedEvent.title}</h4>
                    <div 
                      className="category-badge"
                      style={{ backgroundColor: getCategoryColor(selectedEvent.category) }}
                    >
                      {selectedEvent.category}
                    </div>
                  </div>

                  <div className="detail-section">
                    <h5>Event Information</h5>
                    <div className="info-grid">
                      <div className="info-item">
                        <span className="info-label">Date:</span>
                        <span className="info-value">{formatDate(selectedEvent.date)}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Time:</span>
                        <span className="info-value">{formatTime(selectedEvent.time)}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Location:</span>
                        <span className="info-value">{selectedEvent.location}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Organizer:</span>
                        <span className="info-value">{selectedEvent.organizer_name}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Email:</span>
                        <span className="info-value">{selectedEvent.organizer_email}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Total Seats:</span>
                        <span className="info-value">{selectedEvent.total_seats}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Available Seats:</span>
                        <span className="info-value">{selectedEvent.available_seats}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Registrations:</span>
                        <span className="info-value">{selectedEvent.registration_count}</span>
                      </div>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h5>Description</h5>
                    <p className="event-description">{selectedEvent.description}</p>
                  </div>

                  <div className="detail-section">
                    <h5>Event Timeline</h5>
                    <div className="timeline">
                      <div className="timeline-item">
                        <span className="timeline-label">Created:</span>
                        <span className="timeline-value">{formatDateTime(selectedEvent.created_at)}</span>
                      </div>
                      <div className="timeline-item">
                        <span className="timeline-label">Last Updated:</span>
                        <span className="timeline-value">{formatDateTime(selectedEvent.updated_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="no-selection">
                <div className="no-selection-icon">📋</div>
                <h3>Select an Event</h3>
                <p>Choose an event from the list to view its details and registrations</p>
              </div>
            )}
          </div>

          <div className="registrations-panel">
            <div className="panel-header">
              <h3>Registrations</h3>
              {selectedEvent && (
                <span className="registration-count">
                  {eventRegistrations.length} registered
                </span>
              )}
            </div>

            {selectedEvent ? (
              registrationsLoading ? (
                <div className="loading-registrations">
                  <div className="loading-spinner"></div>
                  <p>Loading registrations...</p>
                </div>
              ) : eventRegistrations.length === 0 ? (
                <div className="no-registrations">
                  <div className="no-registrations-icon">👥</div>
                  <h4>No Registrations</h4>
                  <p>No one has registered for this event yet</p>
                </div>
              ) : (
                <div className="registrations-list">
                  {eventRegistrations.map(registration => (
                    <div key={registration.id} className="registration-item">
                      <div className="registration-header">
                        <div className="user-info">
                          <h5>{registration.user_name}</h5>
                          <span className="user-email">{registration.user_email}</span>
                        </div>
                        <span className={`status-badge ${registration.status}`}>
                          {registration.status}
                        </span>
                      </div>
                      <div className="registration-meta">
                        <span className="registration-date">
                          Registered: {formatDateTime(registration.registration_date)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="no-selection">
                <div className="no-selection-icon">👥</div>
                <h3>No Event Selected</h3>
                <p>Select an event to view its registrations</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEventManagement;
