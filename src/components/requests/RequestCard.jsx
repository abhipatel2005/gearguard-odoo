import { FaTools, FaCalendarAlt, FaUser, FaClock } from 'react-icons/fa';
import { formatDate, isOverdue, formatDuration } from '../../utils/dateUtils';

const RequestCard = ({ request, onClick, showEquipment = true }) => {
  const overdue = isOverdue(request.scheduledDate);
  const statusColors = {
    new: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    repaired: 'bg-green-100 text-green-700',
    scrap: 'bg-red-100 text-red-700',
  };

  return (
    <div
      onClick={onClick}
      className={`card cursor-pointer hover:shadow-lg transition-all ${
        overdue ? 'border-2 border-red-500' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-900 flex-1">{request.subject}</h3>
        <span
          className={`px-2 py-1 text-xs font-semibold rounded ${
            statusColors[request.status] || 'bg-gray-100 text-gray-700'
          }`}
        >
          {request.status.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      {overdue && (
        <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm font-medium text-red-700">⚠️ Overdue</p>
        </div>
      )}

      <div className="space-y-2 mb-3">
        {showEquipment && (
          <div className="flex items-center text-sm text-gray-600">
            <FaTools className="w-4 h-4 mr-2 text-gray-400" />
            <span>{request.equipmentName || 'Unknown Equipment'}</span>
          </div>
        )}
        <div className="flex items-center text-sm text-gray-600">
          <FaCalendarAlt className="w-4 h-4 mr-2 text-gray-400" />
          <span>{formatDate(request.scheduledDate)}</span>
        </div>
        {request.type && (
          <div className="text-sm">
            <span className="font-medium text-gray-700">Type: </span>
            <span className="text-gray-600 capitalize">{request.type}</span>
          </div>
        )}
        {request.duration && (
          <div className="flex items-center text-sm text-gray-600">
            <FaClock className="w-4 h-4 mr-2 text-gray-400" />
            <span>Duration: {formatDuration(request.duration)}</span>
          </div>
        )}
      </div>

      {request.assignedTechnician && (
        <div className="flex items-center space-x-2 pt-3 border-t">
          <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
            <FaUser className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">
              {request.technicianName || 'Assigned Technician'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestCard;

