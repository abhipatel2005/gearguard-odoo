import { useDroppable } from '@dnd-kit/core';
import SortableRequestCard from './SortableRequestCard';

const KanbanColumn = ({ id, title, requests, onRequestClick, color }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${id}`,
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col bg-gray-50 rounded-lg p-4 min-h-[500px] w-full transition-colors ${
        isOver ? 'bg-gray-100 ring-2 ring-primary-500' : ''
      }`}
    >
      <div className={`${color} text-white px-4 py-2 rounded-lg mb-4`}>
        <h3 className="font-semibold text-lg">{title}</h3>
        <span className="text-sm opacity-90">{requests.length} items</span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto">
        {requests.map((request) => (
          <SortableRequestCard
            key={request.id}
            request={request}
            onClick={() => onRequestClick(request)}
          />
        ))}
        {requests.length === 0 && (
          <div className="text-center text-gray-400 py-8">No requests</div>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;

