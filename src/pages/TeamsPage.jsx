import { useState, useEffect } from "react";
import { teamAPI } from "../api/team.api";
import { useAuth } from "../context/AuthContext";
import TeamCard from "../components/teams/TeamCard";
import TeamForm from "../components/teams/TeamForm";
import Modal from "../components/common/Modal";
import Loader from "../components/common/Loader";
import { FaPlus } from "react-icons/fa";

const TeamsPage = () => {
  const { canManageTeams } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const response = await teamAPI.getAll();
      setTeams(response.data);
    } catch (error) {
      console.error("Error fetching teams:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleEdit = (team) => {
    setSelectedTeam(team);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this team?")) {
      try {
        await teamAPI.delete(id);
        fetchTeams();
      } catch (error) {
        console.error("Error deleting team:", error);
        alert("Failed to delete team");
      }
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedTeam(null);
  };

  const handleSuccess = async (teamId) => {
    // Fetch the updated team by ID and update the teams list
    if (teamId) {
      const res = await teamAPI.getById(teamId);
      setTeams((prev) => {
        // Replace or add the updated team
        const updated = res.data;
        const exists = prev.some((t) => t.id === updated.id);
        if (exists) {
          return prev.map((t) => (t.id === updated.id ? updated : t));
        } else {
          return [updated, ...prev];
        }
      });
    } else {
      await fetchTeams();
    }
    setSelectedTeam(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Maintenance Teams</h1>
        {canManageTeams && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <FaPlus />
            <span>Add Team</span>
          </button>
        )}
      </div>

      {teams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              onEdit={canManageTeams ? handleEdit : null}
              onDelete={canManageTeams ? handleDelete : null}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No teams found</p>
          <button
            onClick={() => setIsFormOpen(true)}
            className="btn-primary mt-4"
          >
            Create Your First Team
          </button>
        </div>
      )}

      {/* Team Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={selectedTeam ? "Edit Team" : "Create New Team"}
        size="md"
      >
        <TeamForm
          team={selectedTeam}
          onClose={handleCloseForm}
          onSuccess={handleSuccess}
        />
      </Modal>
    </div>
  );
};

export default TeamsPage;
