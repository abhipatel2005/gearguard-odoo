import { useState, useEffect } from 'react';
import { useEquipment } from '../../context/EquipmentContext';
import { teamAPI } from '../../api/team.api';
import { useToast } from '../common/ToastContainer';
import Loader from '../common/Loader';

const EquipmentForm = ({ equipment = null, onClose, onSuccess }) => {
  const { createEquipment, updateEquipment } = useEquipment();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [teams, setTeams] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    serialNumber: '',
    purchaseDate: '',
    warrantyInfo: '',
    location: '',
    department: '',
    assignedEmployee: '',
    defaultMaintenanceTeam: '',
    category: '',
  });

  useEffect(() => {
    // Load teams for dropdown
    teamAPI.getAll().then((res) => setTeams(res.data));

    // If editing, populate form
    if (equipment) {
      setFormData({
        name: equipment.name || '',
        serialNumber: equipment.serialNumber || '',
        purchaseDate: equipment.purchaseDate || '',
        warrantyInfo: equipment.warrantyInfo || '',
        location: equipment.location || '',
        department: equipment.department || '',
        assignedEmployee: equipment.assignedEmployee || '',
        defaultMaintenanceTeam: equipment.defaultMaintenanceTeam || '',
        category: equipment.category || '',
      });
    }
  }, [equipment]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (equipment) {
        await updateEquipment(equipment.id, formData);
        toast.success('Equipment updated successfully');
      } else {
        await createEquipment(formData);
        toast.success('Equipment created successfully');
      }
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Error saving equipment:', error);
      toast.error('Failed to save equipment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="label">Serial Number *</label>
          <input
            type="text"
            name="serialNumber"
            value={formData.serialNumber}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Purchase Date</label>
          <input
            type="date"
            name="purchaseDate"
            value={formData.purchaseDate}
            onChange={handleChange}
            className="input-field"
          />
        </div>
        <div>
          <label className="label">Warranty Info</label>
          <input
            type="text"
            name="warrantyInfo"
            value={formData.warrantyInfo}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g., 2 years warranty"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Location *</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="label">Department</label>
          <input
            type="text"
            name="department"
            value={formData.department}
            onChange={handleChange}
            className="input-field"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Assigned Employee</label>
          <input
            type="text"
            name="assignedEmployee"
            value={formData.assignedEmployee}
            onChange={handleChange}
            className="input-field"
          />
        </div>
        <div>
          <label className="label">Category</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="input-field"
            placeholder="e.g., Heavy Machinery"
          />
        </div>
      </div>

      <div>
        <label className="label">Default Maintenance Team *</label>
        <select
          name="defaultMaintenanceTeam"
          value={formData.defaultMaintenanceTeam}
          onChange={handleChange}
          className="input-field"
          required
        >
          <option value="">Select a team</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <Loader size="sm" /> : equipment ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
};

export default EquipmentForm;

