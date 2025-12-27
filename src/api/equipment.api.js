import api from './axios';

export const equipmentAPI = {
  // Get all equipment
  getAll: async () => {
    try {
      const response = await api.get('/equipment');
      return response;
    } catch (error) {
      console.error('Error fetching equipment:', error);
      throw error;
    }
  },

  // Get equipment by ID
  getById: async (id) => {
    try {
      const response = await api.get(`/equipment/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching equipment:', error);
      throw error;
    }
  },

  // Create new equipment
  create: async (equipmentData) => {
    try {
      const response = await api.post('/equipment', equipmentData);
      return response;
    } catch (error) {
      console.error('Error creating equipment:', error);
      throw error;
    }
  },

  // Update equipment
  update: async (id, equipmentData) => {
    try {
      const response = await api.put(`/equipment/${id}`, equipmentData);
      return response;
    } catch (error) {
      console.error('Error updating equipment:', error);
      throw error;
    }
  },

  // Delete equipment
  delete: async (id) => {
    try {
      const response = await api.delete(`/equipment/${id}`);
      return response;
    } catch (error) {
      console.error('Error deleting equipment:', error);
      throw error;
    }
  },
};

