import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useRequest } from '../context/RequestContext';
import { useAuth } from '../context/AuthContext';
import RequestCard from '../components/requests/RequestCard';
import RequestForm from '../components/requests/RequestForm';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import { FaPlus, FaSearch, FaFilter } from 'react-icons/fa';

const RequestsPage = () => {
  const { requests, loading, deleteRequest } = useRequest();
  const { canCreateRequests, canViewAllRequests, isManager } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Get equipment filter from URL
  const equipmentFilter = searchParams.get('equipment');

  const filteredRequests = requests.filter((request) => {
    const matchesSearch =
      request.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.equipmentName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || request.status === statusFilter;
    const matchesType = !typeFilter || request.type === typeFilter;
    const matchesEquipment = !equipmentFilter || request.equipment === parseInt(equipmentFilter);
    return matchesSearch && matchesStatus && matchesType && matchesEquipment;
  });

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this request?')) {
      await deleteRequest(id);
    }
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Maintenance Requests</h1>
          {equipmentFilter && (
            <p className="text-gray-600 mt-1">Filtered by equipment</p>
          )}
        </div>
        {canCreateRequests && (
          <button onClick={() => setIsFormOpen(true)} className="btn-primary flex items-center space-x-2">
            <FaPlus />
            <span>New Request</span>
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search requests..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field md:w-48"
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="repaired">Repaired</option>
          <option value="scrap">Scrap</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input-field md:w-48"
        >
          <option value="">All Types</option>
          <option value="corrective">Corrective</option>
          <option value="preventive">Preventive</option>
        </select>
        {equipmentFilter && (
          <button
            onClick={() => {
              setSearchParams({});
            }}
            className="btn-secondary"
          >
            Clear Filter
          </button>
        )}
      </div>

      {/* Requests Grid */}
      {filteredRequests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map((request) => (
            <div key={request.id} className="relative group">
              <RequestCard
                request={request}
                onClick={() => setSelectedRequest(request)}
                showEquipment={true}
              />
              {isManager && (
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDelete(request.id)}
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
          <p className="text-gray-500 text-lg">No requests found</p>
          {canCreateRequests && (
            <button onClick={() => setIsFormOpen(true)} className="btn-primary mt-4">
              Create Your First Request
            </button>
          )}
        </div>
      )}

      {/* Request Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Create New Request"
        size="md"
      >
        <RequestForm
          onClose={() => setIsFormOpen(false)}
          onSuccess={() => {
            setIsFormOpen(false);
          }}
        />
      </Modal>

      {/* Request Details Modal */}
      <Modal
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        title="Request Details"
        size="md"
      >
        {selectedRequest && (
          <RequestForm
            request={selectedRequest}
            onClose={() => setSelectedRequest(null)}
            onSuccess={() => {
              setSelectedRequest(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
};

export default RequestsPage;

