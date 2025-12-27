import { createContext, useContext, useState, useEffect } from 'react';
import { equipmentAPI } from '../api/equipment.api';

const EquipmentContext = createContext();

export const useEquipment = () => {
  const context = useContext(EquipmentContext);
  if (!context) {
    throw new Error('useEquipment must be used within an EquipmentProvider');
  }
  return context;
};

export const EquipmentProvider = ({ children }) => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await equipmentAPI.getAll();
      setEquipment(response.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch equipment');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  const createEquipment = async (equipmentData) => {
    try {
      const response = await equipmentAPI.create(equipmentData);
      setEquipment([...equipment, response.data]);
      return response.data;
    } catch (err) {
      setError(err.message || 'Failed to create equipment');
      throw err;
    }
  };

  const updateEquipment = async (id, equipmentData) => {
    try {
      const response = await equipmentAPI.update(id, equipmentData);
      setEquipment(equipment.map((eq) => (eq.id === id ? response.data : eq)));
      return response.data;
    } catch (err) {
      setError(err.message || 'Failed to update equipment');
      throw err;
    }
  };

  const deleteEquipment = async (id) => {
    try {
      await equipmentAPI.delete(id);
      setEquipment(equipment.filter((eq) => eq.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete equipment');
      throw err;
    }
  };

  const getEquipmentById = (id) => {
    return equipment.find((eq) => eq.id === parseInt(id));
  };

  const value = {
    equipment,
    loading,
    error,
    fetchEquipment,
    createEquipment,
    updateEquipment,
    deleteEquipment,
    getEquipmentById,
  };

  return <EquipmentContext.Provider value={value}>{children}</EquipmentContext.Provider>;
};

