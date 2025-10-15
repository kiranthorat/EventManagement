import api from './api';

export const adminService = {
  // Get admin statistics
  getStats: async () => {
    const response = await api.get('/admin/stats/');
    return response.data;
  },

  // Get all users
  getUsers: async () => {
    const response = await api.get('/admin/users/');
    return response.data;
  },

  // Get all events
  getEvents: async () => {
    const response = await api.get('/admin/events/');
    return response.data;
  },

  // Get single event details (admin view)
  getEvent: async (id) => {
    const response = await api.get(`/admin/events/${id}/`);
    return response.data;
  },

  // Get event registrations (admin view)
  getEventRegistrations: async (eventId) => {
    const response = await api.get(`/admin/events/${eventId}/registrations/`);
    return response.data;
  },

  // Get all registrations (admin view)
  getAllRegistrations: async () => {
    const response = await api.get('/admin/registrations/');
    return response.data;
  }
};
