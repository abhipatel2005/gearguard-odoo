import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import RequestCard from './RequestCard';

const SortableRequestCard = ({ request, onClick }) => {
  const { setNodeRef, transform, transition, isDragging } = useSortable({
    id: `request-${request.id}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <RequestCard request={request} onClick={onClick} showEquipment={true} />
    </div>
  );
};

export default SortableRequestCard;

