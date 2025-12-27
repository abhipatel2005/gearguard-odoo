import { useState, useEffect } from "react";
import socket from "../api/socket";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useRequest } from "../context/RequestContext";
import { useAuth } from "../context/AuthContext";
import KanbanColumn from "../components/requests/KanbanColumn";
import RequestCard from "../components/requests/RequestCard";
import RequestForm from "../components/requests/RequestForm";
import Modal from "../components/common/Modal";
import Loader from "../components/common/Loader";
import { FaPlus } from "react-icons/fa";

const KanbanBoard = () => {
  const { requests, loading, updateRequest, getRequestsByStatus } =
    useRequest();
  const {
    canUpdateRequestStatus,
    canCreateRequests,
    isTechnician,
    user,
    isManager,
    isAdmin,
  } = useAuth();
  const [activeId, setActiveId] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const columns = [
    { id: "new", title: "New", color: "bg-blue-600" },
    { id: "in_progress", title: "In Progress", color: "bg-yellow-600" },
    { id: "repaired", title: "Repaired", color: "bg-green-600" },
    { id: "scrap", title: "Scrap", color: "bg-red-600" },
  ];

  // Filter requests for technicians: only show requests assigned to them
  const getRequestsForColumn = (status) => {
    if (isTechnician && !isManager && !isAdmin && user?.id) {
      return getRequestsByStatus(status).filter(
        (r) => r.assignedTechnician === user.id
      );
    }
    return getRequestsByStatus(status);
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const requestId = parseInt(active.id.toString().replace("request-", ""));
    const overId = over.id.toString();

    // Check if dropped on a column
    if (!overId.startsWith("column-")) return;

    const newStatus = overId.replace("column-", "");

    // Validate status transition
    const request = requests.find((r) => r.id === requestId);
    if (!request) return;

    // Don't update if status hasn't changed
    if (request.status === newStatus) return;

    const validTransitions = {
      new: ["in_progress", "scrap"],
      in_progress: ["repaired", "scrap"],
      repaired: [],
      scrap: [],
    };

    if (!validTransitions[request.status]?.includes(newStatus)) {
      alert(`Invalid status transition from ${request.status} to ${newStatus}`);
      return;
    }

    // Check if technician can pick this request
    if (newStatus === "in_progress" && isTechnician) {
      // In a real app, you'd check if the technician is in the maintenance team
      // For now, we'll auto-assign
      await updateRequest(requestId, {
        status: newStatus,
        assignedTechnician: user?.id || 1,
      });
    } else {
      await updateRequest(requestId, { status: newStatus });
    }
  };

  const activeRequest = activeId
    ? requests.find(
        (r) => r.id === parseInt(activeId.toString().replace("request-", ""))
      )
    : null;

  // ...existing code...

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Kanban Board</h1>
        {canCreateRequests && (
          <button
            onClick={() => setIsFormOpen(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <FaPlus />
            <span>New Request</span>
          </button>
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column) => {
            const columnRequests = getRequestsForColumn(column.id);
            return (
              <SortableContext
                key={column.id}
                id={`column-${column.id}`}
                items={columnRequests.map((r) => `request-${r.id}`)}
                strategy={verticalListSortingStrategy}
              >
                <KanbanColumn
                  id={column.id}
                  title={column.title}
                  requests={columnRequests}
                  onRequestClick={setSelectedRequest}
                  color={column.color}
                />
              </SortableContext>
            );
          })}
        </div>

        <DragOverlay>
          {activeRequest ? (
            <div className="opacity-90">
              <RequestCard request={activeRequest} showEquipment={true} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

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
          <div className="space-y-4">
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

export default KanbanBoard;
