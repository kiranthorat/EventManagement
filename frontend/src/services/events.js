import api from './api';

export const eventService = {
  // Get all events with pagination and filters
  getEvents: async (params = {}) => {
    const response = await api.get('/events/', { params });
    return response.data;
  },

  // Get single event by ID
  getEvent: async (id) => {
    const response = await api.get(`/events/${id}/`);
    return response.data;
  },

  // Create new event (organizers only)
  createEvent: async (eventData) => {
    const response = await api.post('/events/', eventData);
    return response.data;
  },

  // Update event (organizer or admin only)
  updateEvent: async (id, eventData) => {
    const response = await api.put(`/events/${id}/`, eventData);
    return response.data;
  },

  // Delete event (organizer or admin only)
  deleteEvent: async (id) => {
    const response = await api.delete(`/events/${id}/`);
    return response.data;
  },

  // Register for an event
  registerForEvent: async (eventId) => {
    const response = await api.post(`/events/${eventId}/register/`);
    return response.data;
  },

  // Get user's registrations
  getUserRegistrations: async () => {
    const response = await api.get('/user/registrations/');
    return response.data;
  },

  // Cancel registration
  cancelRegistration: async (registrationId) => {
    const response = await api.delete(`/registrations/${registrationId}/cancel/`);
    return response.data;
  },

  // Get organizer's events
  getOrganizerEvents: async () => {
    const response = await api.get('/organizer/events/');
    return response.data;
  },

  // Get event registrations (organizer only)
  getEventRegistrations: async (eventId) => {
    const response = await api.get(`/events/${eventId}/registrations/`);
    return response.data;
  }
};
