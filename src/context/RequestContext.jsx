import { createContext, useContext, useState, useEffect } from 'react';
import { requestAPI } from '../api/request.api';
import { equipmentAPI } from '../api/equipment.api';
import { teamAPI } from '../api/team.api';

const RequestContext = createContext();

export const useRequest = () => {
  const context = useContext(RequestContext);
  if (!context) {
    throw new Error('useRequest must be used within a RequestProvider');
  }
  return context;
};

export const RequestProvider = ({ children }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await requestAPI.getAll();
      // Enrich requests with equipment and team names
      const enrichedRequests = await Promise.all(
        response.data.map(async (request) => {
          try {
            const equipmentRes = await equipmentAPI.getById(request.equipment);
            const teamRes = await teamAPI.getById(request.maintenanceTeam);
            return {
              ...request,
              equipmentName: equipmentRes.data?.name || 'Unknown',
              teamName: teamRes.data?.name || 'Unknown',
            };
          } catch {
            return request;
          }
        })
      );
      setRequests(enrichedRequests);
    } catch (err) {
      setError(err.message || 'Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const createRequest = async (requestData) => {
    try {
      const response = await requestAPI.create(requestData);
      // Enrich the new request
      const equipmentRes = await equipmentAPI.getById(requestData.equipment);
      const teamRes = await teamAPI.getById(requestData.maintenanceTeam);
      const enrichedRequest = {
        ...response.data,
        equipmentName: equipmentRes.data?.name || 'Unknown',
        teamName: teamRes.data?.name || 'Unknown',
      };
      setRequests([...requests, enrichedRequest]);
      return enrichedRequest;
    } catch (err) {
      setError(err.message || 'Failed to create request');
      throw err;
    }
  };

  const updateRequest = async (id, requestData) => {
    try {
      const response = await requestAPI.update(id, requestData);
      // Enrich the updated request
      const equipmentRes = await equipmentAPI.getById(response.data.equipment);
      const teamRes = await teamAPI.getById(response.data.maintenanceTeam);
      const enrichedRequest = {
        ...response.data,
        equipmentName: equipmentRes.data?.name || 'Unknown',
        teamName: teamRes.data?.name || 'Unknown',
      };
      setRequests(requests.map((r) => (r.id === id ? enrichedRequest : r)));
      return enrichedRequest;
    } catch (err) {
      setError(err.message || 'Failed to update request');
      throw err;
    }
  };

  const deleteRequest = async (id) => {
    try {
      await requestAPI.delete(id);
      setRequests(requests.filter((r) => r.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete request');
      throw err;
    }
  };

  const assignTechnician = async (requestId, technicianId) => {
    try {
      const response = await requestAPI.assignTechnician(requestId, technicianId);
      // Enrich the updated request
      const equipmentRes = await equipmentAPI.getById(response.data.equipment);
      const teamRes = await teamAPI.getById(response.data.maintenanceTeam);
      const enrichedRequest = {
        ...response.data,
        equipmentName: equipmentRes.data?.name || 'Unknown',
        teamName: teamRes.data?.name || 'Unknown',
      };
      setRequests(requests.map((r) => (r.id === requestId ? enrichedRequest : r)));
      return enrichedRequest;
    } catch (err) {
      setError(err.message || 'Failed to assign technician');
      throw err;
    }
  };

  const getRequestsByStatus = (status) => {
    return requests.filter((r) => r.status === status);
  };

  const getRequestsByEquipment = (equipmentId) => {
    return requests.filter((r) => r.equipment === parseInt(equipmentId));
  };

  const getOpenRequestsCount = (equipmentId) => {
    if (!equipmentId) {
      return requests.filter((r) => r.status !== 'repaired' && r.status !== 'scrap').length;
    }
    return requests.filter(
      (r) => r.equipment === parseInt(equipmentId) && r.status !== 'repaired' && r.status !== 'scrap'
    ).length;
  };

  const value = {
    requests,
    loading,
    error,
    fetchRequests,
    createRequest,
    updateRequest,
    deleteRequest,
    assignTechnician,
    getRequestsByStatus,
    getRequestsByEquipment,
    getOpenRequestsCount,
  };

  return <RequestContext.Provider value={value}>{children}</RequestContext.Provider>;
};

