import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService } from '../services/events';
import './EventRegistrations.css';

const EventRegistrations = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEventAndRegistrations();
  }, [id]);

  const fetchEventAndRegistrations = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch event details and registrations in parallel
      const [eventData, registrationsData] = await Promise.all([
        eventService.getEvent(id),
        eventService.getEventRegistrations(id)
      ]);
      
      setEvent(eventData);
      setRegistrations(registrationsData);
    } catch (err) {
      setError('Failed to load event registrations. Please try again.');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const exportToCSV = () => {
    if (registrations.length === 0) return;

    const headers = ['Name', 'Email', 'Registration Date', 'Status'];
    const csvContent = [
      headers.join(','),
      ...registrations.map(reg => [
        `"${reg.user_name}"`,
        `"${reg.user_email}"`,
        `"${formatDate(reg.registration_date)}"`,
        `"${reg.status}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event?.title || 'event'}_registrations.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="registrations-loading">
        <div className="loading-spinner"></div>
        <p>Loading registrations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="registrations-error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchEventAndRegistrations} className="btn btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="registrations-error">
        <h2>Event Not Found</h2>
        <p>The event you're looking for doesn't exist.</p>
        <button onClick={() => navigate('/organizer-dashboard')} className="btn btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="event-registrations">
      <div className="registrations-container">
        <div className="registrations-header">
          <div className="header-content">
            <h1>Event Registrations</h1>
            <h2>{event.title}</h2>
            <p className="event-meta">
              {formatDate(event.date)} • {event.location} • {registrations.length} registrations
            </p>
          </div>
          <div className="header-actions">
            <button onClick={exportToCSV} className="btn btn-secondary" disabled={registrations.length === 0}>
              Export CSV
            </button>
            <button onClick={() => navigate('/organizer-dashboard')} className="btn btn-primary">
              Back to Dashboard
            </button>
          </div>
        </div>

        <div className="registrations-content">
          {registrations.length === 0 ? (
            <div className="no-registrations">
              <div className="no-registrations-icon">📝</div>
              <h3>No registrations yet</h3>
              <p>No one has registered for this event yet. Share your event to get registrations!</p>
            </div>
          ) : (
            <div className="registrations-table">
              <div className="table-header">
                <div className="table-cell">Name</div>
                <div className="table-cell">Email</div>
                <div className="table-cell">Registration Date</div>
                <div className="table-cell">Status</div>
              </div>
              {registrations.map((registration) => (
                <div key={registration.id} className="table-row">
                  <div className="table-cell">
                    <div className="user-name">{registration.user_name}</div>
                  </div>
                  <div className="table-cell">
                    <div className="user-email">{registration.user_email}</div>
                  </div>
                  <div className="table-cell">
                    {formatDate(registration.registration_date)}
                  </div>
                  <div className="table-cell">
                    <span className={`status-badge ${registration.status}`}>
                      {registration.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="registrations-summary">
          <div className="summary-card">
            <h3>Registration Summary</h3>
            <div className="summary-stats">
              <div className="summary-stat">
                <span className="stat-number">{registrations.length}</span>
                <span className="stat-label">Total Registrations</span>
              </div>
              <div className="summary-stat">
                <span className="stat-number">
                  {registrations.filter(reg => reg.status === 'confirmed').length}
                </span>
                <span className="stat-label">Confirmed</span>
              </div>
              <div className="summary-stat">
                <span className="stat-number">
                  {registrations.filter(reg => reg.status === 'cancelled').length}
                </span>
                <span className="stat-label">Cancelled</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventRegistrations;
