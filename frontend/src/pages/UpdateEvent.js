import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService } from '../services/events';
import { useAuth } from '../context/AuthContext';
import './UpdateEvent.css';

const UpdateEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [event, setEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    category: '',
    total_seats: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const categoryOptions = [
    { value: 'conference', label: 'Conference' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'webinar', label: 'Webinar' },
    { value: 'concert', label: 'Concert' },
    { value: 'seminar', label: 'Seminar' },
    { value: 'meetup', label: 'Meetup' },
    { value: 'other', label: 'Other' }
  ];

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await eventService.getEvent(id);
      
      // Check if user is the organizer or admin
      if (data.organizer !== user.id && !user.is_admin) {
        setError('You are not authorized to edit this event');
        return;
      }
      
      setEvent(data);
      setFormData({
        title: data.title,
        description: data.description,
        date: data.date,
        time: data.time,
        location: data.location,
        category: data.category,
        total_seats: data.total_seats
      });
    } catch (err) {
      setError('Failed to load event details. Please try again.');
      console.error('Error fetching event:', err);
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
      setSaving(true);
      setError(null);
      setSuccess(false);
      
      await eventService.updateEvent(id, formData);
      setSuccess(true);
      
      // Redirect to organizer dashboard after successful update
      setTimeout(() => {
        navigate('/organizer-dashboard');
      }, 2000);
      
    } catch (err) {
      setError('Failed to update event. Please try again.');
      console.error('Error updating event:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/organizer-dashboard');
  };

  if (loading) {
    return (
      <div className="update-event-loading">
        <div className="loading-spinner"></div>
        <p>Loading event details...</p>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="update-event-error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/organizer-dashboard')} className="btn btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="update-event">
      <div className="update-container">
        <div className="update-header">
          <h1>Update Event</h1>
          <p>Edit your event details</p>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
            <button onClick={() => setError(null)} className="alert-close">
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            Event updated successfully! Redirecting to dashboard...
          </div>
        )}

        <div className="update-content">
          <div className="event-info">
            <h3>Current Event Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Current Registrations:</span>
                <span className="info-value">{event?.registration_count || 0}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Available Seats:</span>
                <span className="info-value">{event?.available_seats || 0}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Created:</span>
                <span className="info-value">
                  {event?.created_at ? new Date(event.created_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
            <div className="warning-box">
              <h4>⚠️ Important Notes:</h4>
              <ul>
                <li>Changing the date, time, or location will affect all registered attendees</li>
                <li>You cannot reduce total seats below the current number of registrations</li>
                <li>Consider notifying attendees of any significant changes</li>
              </ul>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="update-form">
            <div className="form-group">
              <label htmlFor="title">Event Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="form-input"
                placeholder="Enter event title"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                className="form-textarea"
                rows="4"
                placeholder="Enter event description"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date">Date *</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="time">Time *</label>
                <input
                  type="time"
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="location">Location *</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                required
                className="form-input"
                placeholder="Enter event location"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="form-select"
                >
                  <option value="">Select category</option>
                  {categoryOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="total_seats">Total Seats *</label>
                <input
                  type="number"
                  id="total_seats"
                  name="total_seats"
                  value={formData.total_seats}
                  onChange={handleInputChange}
                  required
                  min={event?.registration_count || 1}
                  className="form-input"
                  placeholder="Enter total seats"
                />
                <small className="form-help">
                  Minimum: {event?.registration_count || 1} (current registrations)
                </small>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-secondary"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? 'Updating...' : 'Update Event'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UpdateEvent;
