import React from 'react';
import { Link } from 'react-router-dom';
import './EventCard.css';

const EventCard = ({ event }) => {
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

  return (
    <div className="event-card">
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
        
        <div className="event-organizer">
          by {event.organizer_name}
        </div>
        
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
          <span className="registration-count">
            {event.registration_count} registered
          </span>
        </div>
      </div>
      
      <div className="event-footer">
        <Link to={`/events/${event.id}`} className="view-details-btn">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default EventCard;
