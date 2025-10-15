import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/admin';
import { useAuth } from '../context/AuthContext';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getStats();
      setStats(data);
    } catch (err) {
      setError('Failed to load admin statistics. Please try again.');
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchStats} className="btn btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="dashboard-error">
        <h2>No Data Available</h2>
        <p>Unable to load admin statistics.</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>System overview and statistics</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card primary">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-number">{stats.total_users}</div>
              <div className="stat-label">Total Users</div>
            </div>
          </div>

          <div className="stat-card success">
            <div className="stat-icon">🎉</div>
            <div className="stat-content">
              <div className="stat-number">{stats.total_events}</div>
              <div className="stat-label">Total Events</div>
            </div>
          </div>

          <div className="stat-card info">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <div className="stat-number">{stats.total_registrations}</div>
              <div className="stat-label">Total Registrations</div>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="content-grid">
            <div className="content-card">
              <h3>Users by Role</h3>
              <div className="role-stats">
                <div className="role-item">
                  <span className="role-label">Attendees</span>
                  <span className="role-count">{stats.users_by_role.attendees}</span>
                </div>
                <div className="role-item">
                  <span className="role-label">Organizers</span>
                  <span className="role-count">{stats.users_by_role.organizers}</span>
                </div>
                <div className="role-item">
                  <span className="role-label">Admins</span>
                  <span className="role-count">{stats.users_by_role.admins}</span>
                </div>
              </div>
            </div>

            <div className="content-card">
              <h3>Events by Category</h3>
              <div className="category-stats">
                {Object.entries(stats.events_by_category).map(([category, count]) => (
                  <div key={category} className="category-item">
                    <span className="category-label">{category}</span>
                    <span className="category-count">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="content-card full-width">
            <h3>Recent Registrations</h3>
            {stats.recent_registrations.length === 0 ? (
              <div className="no-data">
                <p>No recent registrations</p>
              </div>
            ) : (
              <div className="registrations-table">
                <div className="table-header">
                  <div className="table-cell">User</div>
                  <div className="table-cell">Event</div>
                  <div className="table-cell">Date</div>
                  <div className="table-cell">Status</div>
                </div>
                {stats.recent_registrations.map((registration) => (
                  <div key={registration.id} className="table-row">
                    <div className="table-cell">
                      <div className="user-info">
                        <div className="user-name">{registration.user_name}</div>
                        <div className="user-email">{registration.user_email}</div>
                      </div>
                    </div>
                    <div className="table-cell">
                      <div className="event-name">{registration.event_title}</div>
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
        </div>

        <div className="admin-actions">
          <h3>Admin Actions</h3>
          <div className="action-buttons">
            <Link to="/admin/events" className="btn btn-primary">
              Manage Events
            </Link>
            <a 
              href="http://localhost:8000/admin/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              Django Admin Panel
            </a>
            <button onClick={fetchStats} className="btn btn-secondary">
              Refresh Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
