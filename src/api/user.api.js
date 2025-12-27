import api from './axios';

export const userAPI = {
    // Get all users
    getAll: async () => {
        try {
            const response = await api.get('/users');
            return response;
        } catch (error) {
            console.error('Error fetching users:', error);
            throw error;
        }
    },
};
