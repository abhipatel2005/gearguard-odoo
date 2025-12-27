import { useNavigate } from 'react-router-dom';
import { FaWrench, FaMapMarkerAlt, FaBuilding, FaUser } from 'react-icons/fa';
import { formatDate } from '../../utils/dateUtils';
import { useRequest } from '../../context/RequestContext';
import EquipmentMaintenanceButton from './EquipmentMaintenanceButton';

const EquipmentCard = ({ equipment }) => {
  const navigate = useNavigate();
  const { getOpenRequestsCount } = useRequest();
  const openRequestsCount = getOpenRequestsCount(equipment.id);

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{equipment.name}</h3>
          <p className="text-sm text-gray-500">SN: {equipment.serialNumber}</p>
        </div>
        <span className="px-2 py-1 text-xs font-semibold text-green-700 bg-green-100 rounded">
          {equipment.status}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <FaMapMarkerAlt className="w-4 h-4 mr-2 text-gray-400" />
          <span>{equipment.location}</span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <FaBuilding className="w-4 h-4 mr-2 text-gray-400" />
          <span>{equipment.department}</span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <FaUser className="w-4 h-4 mr-2 text-gray-400" />
          <span>{equipment.assignedEmployee}</span>
        </div>
        <div className="text-sm text-gray-600">
          <span className="font-medium">Purchase Date: </span>
          {formatDate(equipment.purchaseDate)}
        </div>
        <div className="text-sm text-gray-600">
          <span className="font-medium">Warranty: </span>
          {equipment.warrantyInfo}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t">
        <EquipmentMaintenanceButton equipmentId={equipment.id} count={openRequestsCount} />
        <button
          onClick={() => navigate(`/equipment/${equipment.id}`)}
          className="text-primary-600 hover:text-primary-700 font-medium text-sm"
        >
          View Details →
        </button>
      </div>
    </div>
  );
};

export default EquipmentCard;

