import React, { useState, useEffect } from 'react';
import { eventService } from '../services/events';
import EventCard from '../components/EventCard';
import SearchFilter from '../components/SearchFilter';
import Pagination from '../components/Pagination';
import './Home.css';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0
  });
  const [searchParams, setSearchParams] = useState({
    search: '',
    category: '',
    date: '',
    page: 1
  });

  const fetchEvents = async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await eventService.getEvents(params);
      
      setEvents(response.results || response);
      
      if (response.count !== undefined) {
        setPagination({
          currentPage: Math.ceil((response.offset || 0) / 10) + 1,
          totalPages: Math.ceil(response.count / 10),
          totalCount: response.count
        });
      }
    } catch (err) {
      setError('Failed to load events. Please try again.');
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(searchParams);
  }, [searchParams]);

  const handleSearch = (searchTerm) => {
    setSearchParams(prev => ({
      ...prev,
      search: searchTerm,
      page: 1
    }));
  };

  const handleFilter = (filters) => {
    setSearchParams(prev => ({
      ...prev,
      category: filters.category,
      date: filters.date,
      page: 1
    }));
  };

  const handlePageChange = (page) => {
    setSearchParams(prev => ({
      ...prev,
      page: page
    }));
  };

  const getDateFilterValue = (dateFilter) => {
    if (!dateFilter) return '';
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    switch (dateFilter) {
      case 'today':
        return today.toISOString().split('T')[0];
      case 'tomorrow':
        return tomorrow.toISOString().split('T')[0];
      case 'this_week':
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        return weekStart.toISOString().split('T')[0];
      case 'next_week':
        const nextWeekStart = new Date(today);
        nextWeekStart.setDate(today.getDate() - today.getDay() + 7);
        return nextWeekStart.toISOString().split('T')[0];
      case 'this_month':
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        return monthStart.toISOString().split('T')[0];
      default:
        return '';
    }
  };

  const buildApiParams = () => {
    const params = {
      page: searchParams.page,
      search: searchParams.search
    };
    
    if (searchParams.category) {
      params.category = searchParams.category;
    }
    
    if (searchParams.date) {
      params.date = getDateFilterValue(searchParams.date);
    }
    
    return params;
  };

  useEffect(() => {
    const apiParams = buildApiParams();
    fetchEvents(apiParams);
  }, [searchParams]);

  return (
    <div className="home">
      <div className="home-header">
        <h1>Discover Amazing Events</h1>
        <p>Find and register for conferences, workshops, webinars, and more</p>
      </div>

      <div className="home-content">
        <SearchFilter
          onSearch={handleSearch}
          onFilter={handleFilter}
          isLoading={loading}
        />

        {loading && (
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Loading events...</p>
          </div>
        )}

        {error && (
          <div className="error">
            <p>{error}</p>
            <button onClick={() => fetchEvents(buildApiParams())} className="retry-btn">
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="no-events">
            <h3>No events found</h3>
            <p>Try adjusting your search criteria or check back later for new events.</p>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <>
            <div className="events-header">
              <h2>Upcoming Events</h2>
              <p className="events-count">
                {pagination.totalCount} event{pagination.totalCount !== 1 ? 's' : ''} found
              </p>
            </div>

            <div className="events-grid">
              {events.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>

            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
              isLoading={loading}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
