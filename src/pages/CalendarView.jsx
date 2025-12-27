import { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useRequest } from '../context/RequestContext';
import { useAuth } from '../context/AuthContext';
import RequestForm from '../components/requests/RequestForm';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import { formatDate } from '../utils/dateUtils';
import { FaPlus } from 'react-icons/fa';

const CalendarView = () => {
  const { requests, loading } = useRequest();
  const { canSchedulePreventive } = useAuth();
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Filter only preventive maintenance requests
  const preventiveRequests = requests.filter((r) => r.type === 'preventive');

  // Format events for FullCalendar
  const events = preventiveRequests.map((request) => ({
    id: request.id,
    title: request.subject,
    start: request.scheduledDate,
    backgroundColor: request.status === 'overdue' ? '#ef4444' : '#3b82f6',
    borderColor: request.status === 'overdue' ? '#dc2626' : '#2563eb',
    extendedProps: {
      request,
    },
  }));

  const handleDateClick = (arg) => {
    if (canSchedulePreventive) {
      setSelectedDate(arg.dateStr);
      setIsFormOpen(true);
    }
  };

  const handleEventClick = (arg) => {
    setSelectedRequest(arg.event.extendedProps.request);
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
          <h1 className="text-3xl font-bold text-gray-900">Preventive Maintenance Calendar</h1>
          <p className="text-gray-600 mt-1">
            Showing {preventiveRequests.length} preventive maintenance requests
          </p>
        </div>
        {canSchedulePreventive && (
          <button onClick={() => setIsFormOpen(true)} className="btn-primary flex items-center space-x-2">
            <FaPlus />
            <span>Schedule Maintenance</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,dayGridWeek',
          }}
          editable={false}
          selectable={canSchedulePreventive}
          height="auto"
        />
      </div>

      {/* Request Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedDate(null);
        }}
        title={selectedDate ? `Schedule Maintenance for ${formatDate(selectedDate)}` : 'Schedule Preventive Maintenance'}
        size="md"
      >
        <RequestForm
          request={selectedDate ? { scheduledDate: selectedDate, type: 'preventive', id: null } : null}
          onClose={() => {
            setIsFormOpen(false);
            setSelectedDate(null);
          }}
          onSuccess={() => {
            setIsFormOpen(false);
            setSelectedDate(null);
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
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Subject</label>
                <p className="text-gray-900">{selectedRequest.subject}</p>
              </div>
              <div>
                <label className="label">Equipment</label>
                <p className="text-gray-900">{selectedRequest.equipmentName}</p>
              </div>
              <div>
                <label className="label">Scheduled Date</label>
                <p className="text-gray-900">{formatDate(selectedRequest.scheduledDate)}</p>
              </div>
              <div>
                <label className="label">Status</label>
                <p className="text-gray-900 capitalize">{selectedRequest.status}</p>
              </div>
            </div>
            <RequestForm
              request={selectedRequest}
              onClose={() => setSelectedRequest(null)}
              onSuccess={() => {
                setSelectedRequest(null);
              }}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CalendarView;

