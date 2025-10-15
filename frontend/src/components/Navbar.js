import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return null;
    
    switch (user.role) {
      case 'admin':
        return <Link to="/admin-dashboard">Admin Dashboard</Link>;
      case 'organizer':
        return <Link to="/organizer-dashboard">Organizer Dashboard</Link>;
      case 'attendee':
        return <Link to="/dashboard">My Dashboard</Link>;
      default:
        return null;
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          EventManager
        </Link>
        
        <div className="navbar-menu">
          <Link to="/" className="navbar-link">Home</Link>
          
          {isAuthenticated && user?.role === 'organizer' && (
            <Link to="/create-event" className="navbar-link">Create Event</Link>
          )}
          
          {isAuthenticated && getDashboardLink()}
          
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/register" className="navbar-link">Register</Link>
            </>
          ) : (
            <div className="navbar-user">
              <span className="navbar-username">
                Welcome, {user?.first_name || user?.username}
              </span>
              <button onClick={handleLogout} className="navbar-logout">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
