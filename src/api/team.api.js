import api from './axios';

export const teamAPI = {
  // Get all teams
  getAll: async () => {
    try {
      const response = await api.get('/teams');
      return response;
    } catch (error) {
      console.error('Error fetching teams:', error);
      throw error;
    }
  },

  // Get team by ID
  getById: async (id) => {
    try {
      const response = await api.get(`/teams/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching team:', error);
      throw error;
    }
  },

  // Create new team
  create: async (teamData) => {
    try {
      const response = await api.post('/teams', teamData);
      return response;
    } catch (error) {
      console.error('Error creating team:', error);
      throw error;
    }
  },

  // Update team
  update: async (id, teamData) => {
    try {
      const response = await api.put(`/teams/${id}`, teamData);
      return response;
    } catch (error) {
      console.error('Error updating team:', error);
      throw error;
    }
  },

  // Delete team
  delete: async (id) => {
    try {
      const response = await api.delete(`/teams/${id}`);
      return response;
    } catch (error) {
      console.error('Error deleting team:', error);
      throw error;
    }
  },
};

