import { useState } from 'react';
import { useEquipment } from '../context/EquipmentContext';
import { useAuth } from '../context/AuthContext';
import EquipmentCard from '../components/equipment/EquipmentCard';
import EquipmentForm from '../components/equipment/EquipmentForm';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import { FaPlus, FaSearch } from 'react-icons/fa';

const EquipmentPage = () => {
  const { equipment, loading, deleteEquipment } = useEquipment();
  const { canManageEquipment } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filterDepartment, setFilterDepartment] = useState('');

  const departments = [...new Set(equipment.map((eq) => eq.department).filter(Boolean))];

  const filteredEquipment = equipment.filter((eq) => {
    const matchesSearch =
      eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = !filterDepartment || eq.department === filterDepartment;
    return matchesSearch && matchesDepartment;
  });

  const handleEdit = (eq) => {
    setSelectedEquipment(eq);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this equipment?')) {
      await deleteEquipment(id);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedEquipment(null);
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
        <h1 className="text-3xl font-bold text-gray-900">Equipment Management</h1>
        {canManageEquipment && (
          <button onClick={() => setIsFormOpen(true)} className="btn-primary flex items-center space-x-2">
            <FaPlus />
            <span>Add Equipment</span>
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, serial number, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <select
          value={filterDepartment}
          onChange={(e) => setFilterDepartment(e.target.value)}
          className="input-field md:w-64"
        >
          <option value="">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {/* Equipment Grid */}
      {filteredEquipment.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEquipment.map((eq) => (
            <div key={eq.id} className="relative group">
              <EquipmentCard equipment={eq} />
              {canManageEquipment && (
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                  <button
                    onClick={() => handleEdit(eq)}
                    className="bg-white shadow-md px-3 py-1.5 rounded text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(eq.id)}
                    className="bg-red-600 text-white shadow-md px-3 py-1.5 rounded text-sm hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No equipment found</p>
          {canManageEquipment && (
            <button onClick={() => setIsFormOpen(true)} className="btn-primary mt-4">
              Add Your First Equipment
            </button>
          )}
        </div>
      )}

      {/* Equipment Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={selectedEquipment ? 'Edit Equipment' : 'Add New Equipment'}
        size="lg"
      >
        <EquipmentForm
          equipment={selectedEquipment}
          onClose={handleCloseForm}
          onSuccess={() => {
            handleCloseForm();
          }}
        />
      </Modal>
    </div>
  );
};

export default EquipmentPage;

