import { useState, useEffect } from "react";
import { useRequest } from "../../context/RequestContext";
import { useEquipment } from "../../context/EquipmentContext";
import { teamAPI } from "../../api/team.api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../common/ToastContainer";
import Loader from "../common/Loader";

import { requestAPI } from "../../api/request.api";

const RequestForm = ({ request = null, onClose, onSuccess }) => {
  const { createRequest, updateRequest } = useRequest();
  const { equipment } = useEquipment();
  const { user, isManager, isAdmin } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [teams, setTeams] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [formData, setFormData] = useState({
    subject: "",
    equipment: "",
    type: "corrective",
    scheduledDate: "",
    maintenanceTeam: "",
    duration: "",
    assignedTechnician: "",
  });

  useEffect(() => {
    teamAPI.getAll().then((res) => setTeams(res.data));

    if (request && request.id) {
      setFormData({
        subject: request.subject || "",
        equipment: request.equipment || "",
        type: request.type || "corrective",
        scheduledDate: request.scheduledDate || "",
        maintenanceTeam: request.maintenanceTeam || "",
        duration: request.duration || "",
        assignedTechnician: request.assignedTechnician || "",
      });
    } else if (request && !request.id) {
      setFormData({
        subject: "",
        equipment: "",
        type: request.type || "corrective",
        scheduledDate: request.scheduledDate || "",
        maintenanceTeam: "",
        duration: "",
        assignedTechnician: "",
      });
    }
  }, [request]);

  // Fetch technicians for selected team
  useEffect(() => {
    const fetchTechnicians = async () => {
      if (!formData.maintenanceTeam) {
        setTechnicians([]);
        return;
      }
      const team = teams.find(
        (t) => t.id === parseInt(formData.maintenanceTeam)
      );
      if (team && team.members) {
        // Only technicians
        setTechnicians(team.members.filter((m) => m.role === "technician"));
      } else {
        setTechnicians([]);
      }
    };
    fetchTechnicians();
  }, [formData.maintenanceTeam, teams]);

  // Auto-fill maintenance team when equipment is selected
  useEffect(() => {
    if (formData.equipment && equipment.length > 0) {
      const selectedEquipment = equipment.find(
        (eq) => eq.id === parseInt(formData.equipment)
      );
      if (selectedEquipment && selectedEquipment.defaultMaintenanceTeam) {
        setFormData((prev) => ({
          ...prev,
          maintenanceTeam: selectedEquipment.defaultMaintenanceTeam.toString(),
        }));
      }
    }
  }, [formData.equipment, equipment]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // If maintenanceTeam changes, clear assignedTechnician
    if (name === "maintenanceTeam") {
      setFormData((prev) => ({ ...prev, assignedTechnician: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = {
        ...formData,
        equipment: parseInt(formData.equipment),
        maintenanceTeam: parseInt(formData.maintenanceTeam),
        duration: formData.duration ? parseFloat(formData.duration) : null,
      };

      let reqId = null;
      if (request && request.id) {
        await updateRequest(request.id, submitData);
        reqId = request.id;
        toast.success("Request updated successfully");
      } else {
        const res = await createRequest(submitData);
        reqId = res?.data?.id;
        toast.success("Request created successfully");
      }

      // Manual technician assignment (admin/manager only)
      if ((isAdmin || isManager) && formData.assignedTechnician && reqId) {
        await requestAPI.assignTechnician(reqId, formData.assignedTechnician);
        toast.success("Technician assigned successfully");
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("Error saving request:", error);
      toast.error("Failed to save request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Subject *</label>
        <input
          type="text"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          className="input-field"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Equipment *</label>
          <select
            name="equipment"
            value={formData.equipment}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="">Select equipment</option>
            {equipment.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.name} - {eq.serialNumber}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Type *</label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="corrective">Corrective (Breakdown)</option>
            <option value="preventive">Preventive (Routine Checkup)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="label">Maintenance Team *</label>
        <select
          name="maintenanceTeam"
          value={formData.maintenanceTeam}
          onChange={handleChange}
          className="input-field"
          required
        >
          <option value="">Select team</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <p className="text-xs text-gray-500 mt-1">
          Automatically filled based on selected equipment
        </p>
      </div>

      {(isAdmin || isManager) && formData.maintenanceTeam && (
        <div>
          <label className="label">Assign Technician (Override)</label>
          {technicians.length > 0 ? (
            <select
              name="assignedTechnician"
              value={formData.assignedTechnician}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Auto (Least Busy)</option>
              {technicians.map((tech) => (
                <option key={tech.id} value={tech.id}>
                  {tech.name} ({tech.email})
                </option>
              ))}
            </select>
          ) : (
            <div className="input-field bg-gray-100 text-gray-400">
              No technicians available in this team
            </div>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Only technicians in the selected team are shown. Leave blank for
            auto-assignment.
          </p>
        </div>
      )}

      <div>
        <label className="label">Scheduled Date *</label>
        <input
          type="date"
          name="scheduledDate"
          value={formData.scheduledDate}
          onChange={handleChange}
          className="input-field"
          required
        />
      </div>

      {request && request.status === "repaired" && (
        <div>
          <label className="label">Duration (hours)</label>
          <input
            type="number"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="input-field"
            step="0.5"
            min="0"
            placeholder="Enter duration in hours"
          />
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="btn-secondary"
          disabled={loading}
        >
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <Loader size="sm" /> : request ? "Update" : "Create"}
        </button>
      </div>
    </form>
  );
};

export default RequestForm;
