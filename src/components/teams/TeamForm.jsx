import { useState, useEffect } from "react";
import { teamAPI } from "../../api/team.api";
import { userAPI } from "../../api/user.api";
import Loader from "../common/Loader";

const TeamForm = ({ team = null, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    members: [],
  });
  const [technicians, setTechnicians] = useState([]);

  useEffect(() => {
    // Fetch all technicians
    userAPI.getAll().then((res) => {
      setTechnicians(res.data.filter((u) => u.role === "technician"));
    });
    if (team) {
      setFormData({
        name: team.name || "",
        description: team.description || "",
        members: team.members?.map((m) => m.id) || [],
      });
    }
  }, [team]);

  const handleChange = (e) => {
    const { name, value, type, options } = e.target;
    if (name === "members" && type === "select-multiple") {
      const selected = Array.from(options)
        .filter((o) => o.selected)
        .map((o) => parseInt(o.value));
      setFormData((prev) => ({ ...prev, members: selected }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let teamId = null;
      if (team) {
        await teamAPI.update(team.id, formData);
        teamId = team.id;
      } else {
        const res = await teamAPI.create(formData);
        teamId = res?.data?.id;
      }
      onSuccess?.(teamId);
      onClose();
    } catch (error) {
      console.error("Error saving team:", error);
      alert("Failed to save team. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Team Name *</label>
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
        <label className="label">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="input-field"
          rows="3"
          placeholder="Describe the team's responsibilities..."
        />
      </div>

      <div>
        <label className="label">Technicians in Team</label>
        <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto border rounded p-2 bg-white">
          {technicians.map((tech) => (
            <label key={tech.id} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.members.includes(tech.id)}
                onChange={(e) => {
                  setFormData((prev) => {
                    const members = prev.members.includes(tech.id)
                      ? prev.members.filter((id) => id !== tech.id)
                      : [...prev.members, tech.id];
                    return { ...prev, members };
                  });
                }}
              />
              <span>
                {tech.name} ({tech.email})
              </span>
            </label>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Check to add technicians to this team.
        </p>
      </div>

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
          {loading ? <Loader size="sm" /> : team ? "Update" : "Create"}
        </button>
      </div>
    </form>
  );
};

export default TeamForm;
