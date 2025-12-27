import api from './axios';

export const requestAPI = {
  // Get all requests
  getAll: async () => {
    try {
      const response = await api.get('/requests');
      return response;
    } catch (error) {
      console.error('Error fetching requests:', error);
      throw error;
    }
  },

  // Get requests by equipment
  getByEquipment: async (equipmentId) => {
    try {
      const response = await api.get(`/requests?equipment=${equipmentId}`);
      return response;
    } catch (error) {
      console.error('Error fetching requests:', error);
      throw error;
    }
  },

  // Get request by ID
  getById: async (id) => {
    try {
      const response = await api.get(`/requests/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching request:', error);
      throw error;
    }
  },

  // Create new request
  create: async (requestData) => {
    try {
      const response = await api.post('/requests', requestData);
      return response;
    } catch (error) {
      console.error('Error creating request:', error);
      throw error;
    }
  },

  // Update request
  update: async (id, requestData) => {
    try {
      const response = await api.put(`/requests/${id}`, requestData);
      return response;
    } catch (error) {
      console.error('Error updating request:', error);
      throw error;
    }
  },

  // Delete request
  delete: async (id) => {
    try {
      const response = await api.delete(`/requests/${id}`);
      return response;
    } catch (error) {
      console.error('Error deleting request:', error);
      throw error;
    }
  },

  // Assign technician to request
  assignTechnician: async (requestId, technicianId) => {
    try {
      const response = await api.post(`/requests/${requestId}/assign`, { technicianId });
      return response;
    } catch (error) {
      console.error('Error assigning technician:', error);
      throw error;
    }
  },
};

