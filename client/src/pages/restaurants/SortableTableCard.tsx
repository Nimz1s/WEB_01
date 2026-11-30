
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Table } from '@/services/bookingService';

interface SortableTableCardProps {
  table: Table;
  onEdit: (table: Table) => void;
  onDelete: (table: Table) => void;
}

const SortableTableCard = ({
  table,
  onEdit,
  onDelete,
}: SortableTableCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: table.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
    >
      <div>
        <h3 className="font-semibold text-gray-800 dark:text-white">
          Столик №{table.number}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-300">
          Місткість: {table.capacity} осіб
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-300">
          {table.isActive ? 'Активний' : 'Неактивний'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab rounded-md bg-gray-100 px-3 py-2 text-gray-700 hover:bg-gray-200 active:cursor-grabbing dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
          aria-label={`Перетягнути столик №${table.number}`}
          title="Перетягнути для зміни порядку"
        >
          ⠿ Перемістити
        </button>

        <button
          type="button"
          onClick={() => onEdit(table)}
          className="rounded-md bg-blue-100 px-3 py-2 text-sm text-blue-700 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-200 dark:hover:bg-blue-800"
        >
          Редагувати
        </button>

        <button
          type="button"
          onClick={() => onDelete(table)}
          className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800"
        >
          Видалити
        </button>
      </div>
    </div>
  );
};

export default SortableTableCard;
