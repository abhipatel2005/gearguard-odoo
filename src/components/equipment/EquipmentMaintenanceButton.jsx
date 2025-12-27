import { useNavigate } from 'react-router-dom';
import { FaWrench } from 'react-icons/fa';

const EquipmentMaintenanceButton = ({ equipmentId, count = 0 }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/requests?equipment=${equipmentId}`);
  };

  return (
    <button
      onClick={handleClick}
      className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
    >
      <FaWrench className="w-4 h-4" />
      <span>Maintenance</span>
      {count > 0 && (
        <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
          {count}
        </span>
      )}
    </button>
  );
};

export default EquipmentMaintenanceButton;

