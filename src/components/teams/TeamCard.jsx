import { FaUsers, FaUser } from 'react-icons/fa';

const TeamCard = ({ team, onEdit, onDelete }) => {
  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{team.name}</h3>
          {team.description && (
            <p className="text-sm text-gray-500 mt-1">{team.description}</p>
          )}
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <FaUsers className="w-4 h-4 mr-2 text-gray-400" />
          <span className="font-medium">{team.members?.length || 0} Members</span>
        </div>

        {team.members && team.members.length > 0 && (
          <div className="mt-3 space-y-2">
            <p className="text-xs font-medium text-gray-500 uppercase">Team Members:</p>
            <div className="flex flex-wrap gap-2">
              {team.members.slice(0, 3).map((member) => (
                <div
                  key={member.id}
                  className="flex items-center space-x-2 bg-gray-100 px-3 py-1.5 rounded-lg"
                >
                  <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                    <FaUser className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-sm text-gray-700">{member.name}</span>
                </div>
              ))}
              {team.members.length > 3 && (
                <div className="flex items-center bg-gray-100 px-3 py-1.5 rounded-lg">
                  <span className="text-sm text-gray-700">
                    +{team.members.length - 3} more
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {onEdit && onDelete && (
        <div className="flex justify-end space-x-2 pt-4 border-t">
          <button onClick={() => onEdit(team)} className="btn-secondary text-sm">
            Edit
          </button>
          <button onClick={() => onDelete(team.id)} className="btn-danger text-sm">
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default TeamCard;

