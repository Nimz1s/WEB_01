
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';

import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import {
  bookingService,
  type Table,
  type UpdateTableData,
} from '@/services/bookingService';

import SortableTableCard from './SortableTableCard';
import Loading from '@/components/common/Loading';
import Card from '@/components/common/Card';

import type React from 'react';

const RestaurantTablesPage = () => {
  const { id: restaurantId } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const [tables, setTables] = useState<Table[]>([]);

  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState('4');
  const [isActive, setIsActive] = useState(true);

  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [deletingTable, setDeletingTable] = useState<Table | null>(null);

  const [editNumber, setEditNumber] = useState('');
  const [editCapacity, setEditCapacity] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  const tablesQuery = useQuery({
    queryKey: ['restaurant-tables'],
    queryFn: bookingService.getTables,
    enabled: Boolean(restaurantId),
  });

  useEffect(() => {
    if (tablesQuery.data && restaurantId) {
      const restaurantTables = tablesQuery.data
        .filter((table) => table.restaurantId === restaurantId)
        .sort(
          (a, b) =>
            a.sortOrder - b.sortOrder || a.number - b.number,
        );

      setTables(restaurantTables);
    }
  }, [tablesQuery.data, restaurantId]);

  const createTableMutation = useMutation({
  mutationFn: bookingService.createTable,

  onSuccess: async () => {
    await queryClient.invalidateQueries({
      queryKey: ['restaurant-tables'],
    });

    setTableNumber('');
    setCapacity('4');
    setIsActive(true);

    toast.success('Столик успішно створено!');
  },

  onError: (error: any) => {
    toast.error(
      error.response?.data?.message || 'Не вдалося створити столик.',
    );
  },
  });

  const updateTableMutation = useMutation({
  mutationFn: ({
    tableId,
    data,
  }: {
    tableId: string;
    data: UpdateTableData;
  }) => bookingService.updateTable(tableId, data),

  onSuccess: async () => {
    await queryClient.invalidateQueries({
      queryKey: ['restaurant-tables'],
    });

    setEditingTable(null);
    toast.success('Столик успішно оновлено!');
  },

  onError: (error: any) => {
    toast.error(
      error.response?.data?.message || 'Не вдалося оновити столик.',
    );
  },
  });

  const deleteTableMutation = useMutation({
  mutationFn: (tableId: string) => bookingService.deleteTable(tableId),

  onSuccess: async () => {
    await queryClient.invalidateQueries({
      queryKey: ['restaurant-tables'],
    });

    setDeletingTable(null);
    toast.success('Столик успішно видалено!');
  },

  onError: (error: any) => {
    toast.error(
      error.response?.data?.message ||
        'Не вдалося видалити столик. Можливо, з ним пов’язані бронювання.',
    );
  },
  });

  const reorderMutation = useMutation({
    mutationFn: (tableIds: string[]) =>
      bookingService.reorderTables(restaurantId!, tableIds),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['restaurant-tables'],
      });
      toast.success('Порядок столиків збережено');
    },
    onError: async () => {
      toast.error('Не вдалося зберегти порядок столиків');
      await queryClient.invalidateQueries({
        queryKey: ['restaurant-tables'],
      });
    },
  });

  const handleCreateTable = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  const number = Number(tableNumber);
  const tableCapacity = Number(capacity);

  if (!restaurantId) {
    toast.error('Не вдалося визначити ресторан.');
    return;
  }

  if (!Number.isInteger(number) || number < 1) {
    toast.error('Введи коректний номер столика.');
    return;
  }

  if (!Number.isInteger(tableCapacity) || tableCapacity < 1) {
    toast.error('Кількість місць має бути не менше 1.');
    return;
  }

  if (tables.some((table) => table.number === number)) {
    toast.error('Столик із таким номером уже існує.');
    return;
  }

  createTableMutation.mutate({
    restaurantId,
    number,
    capacity: tableCapacity,
    isActive,
  });
  };

  const handleEditClick = (table: Table) => {
  setEditingTable(table);
  setEditNumber(String(table.number));
  setEditCapacity(String(table.capacity));
  setEditIsActive(table.isActive);
};

const handleUpdateTable = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  if (!editingTable) {
    return;
  }

  const number = Number(editNumber);
  const tableCapacity = Number(editCapacity);

  if (!Number.isInteger(number) || number < 1) {
    toast.error('Введи коректний номер столика.');
    return;
  }

  if (!Number.isInteger(tableCapacity) || tableCapacity < 1) {
    toast.error('Кількість місць має бути не менше 1.');
    return;
  }

  if (
    tables.some(
      (table) =>
        table.number === number && table.id !== editingTable.id,
    )
  ) {
    toast.error('Столик із таким номером уже існує.');
    return;
  }

  updateTableMutation.mutate({
    tableId: editingTable.id,
    data: {
      number,
      capacity: tableCapacity,
      isActive: editIsActive,
    },
  });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = tables.findIndex(
      (table) => table.id === active.id,
    );
    const newIndex = tables.findIndex(
      (table) => table.id === over.id,
    );

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const reorderedTables = arrayMove(tables, oldIndex, newIndex);

    setTables(reorderedTables);
    reorderMutation.mutate(
      reorderedTables.map((table) => table.id),
    );
  };

  if (tablesQuery.isLoading) {
    return <Loading />;
  }

  if (tablesQuery.isError) {
    return (
      <div className="p-6 text-red-600">
        Не вдалося завантажити столики.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <Link
          to="/restaurants"
          className="text-sm text-blue-600 hover:underline"
        >
          ← До ресторанів
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
          Керування столиками
        </h1>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Перетягни столик за кнопку, щоб змінити його порядок.
          Зміни автоматично зберігаються.
        </p>
      </div>

      <Card>
        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Створити новий столик
        </h2>

        <form onSubmit={handleCreateTable} className="space-y-4">
            <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                Номер столика
            </label>
            <input
                type="number"
                min="1"
                value={tableNumber}
                onChange={(event) => setTableNumber(event.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white outline-none focus:border-primary-600"
                placeholder="Наприклад, 2"
            />
            </div>

            <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                Кількість місць
            </label>
            <input
                type="number"
                min="1"
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white outline-none focus:border-primary-600"
            />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                className="h-4 w-4"
            />
            Столик активний
            </label>

            <button
            type="submit"
            disabled={createTableMutation.isPending}
            className="rounded-lg bg-primary-600 px-5 py-2 text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
            {createTableMutation.isPending ? 'Створення...' : 'Створити столик'}
            </button>
        </form>
      </Card>

      {editingTable && (
    <Card>
        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
        Редагувати столик №{editingTable.number}
        </h2>

        <form onSubmit={handleUpdateTable} className="space-y-4">
        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
            Номер столика
            </label>
            <input
            type="number"
            min="1"
            value={editNumber}
            onChange={(event) => setEditNumber(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
        </div>

        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
            Кількість місць
            </label>
            <input
            type="number"
            min="1"
            value={editCapacity}
            onChange={(event) => setEditCapacity(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
            type="checkbox"
            checked={editIsActive}
            onChange={(event) => setEditIsActive(event.target.checked)}
            />
            Столик активний
        </label>

        <div className="flex gap-2">
            <button
            type="submit"
            disabled={updateTableMutation.isPending}
            className="rounded-lg bg-primary-600 px-4 py-2 text-white hover:bg-primary-700 disabled:opacity-50"
            >
            {updateTableMutation.isPending ? 'Збереження...' : 'Зберегти'}
            </button>

            <button
            type="button"
            onClick={() => setEditingTable(null)}
            className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-300"
            >
            Скасувати
            </button>
        </div>
        </form>
    </Card>
      )}

      {deletingTable && (
        <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Видалити столик №{deletingTable.number}?
            </h2>

            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Ти впевнений, що хочеш видалити цей столик? Цю дію не можна буде скасувати.
            </p>

            <div className="mt-4 flex gap-2">
            <button
                type="button"
                onClick={() => deleteTableMutation.mutate(deletingTable.id)}
                disabled={deleteTableMutation.isPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
            >
                {deleteTableMutation.isPending ? 'Видалення...' : 'Так, видалити'}
            </button>

            <button
                type="button"
                onClick={() => setDeletingTable(null)}
                disabled={deleteTableMutation.isPending}
                className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-300 disabled:opacity-50"
            >
                Скасувати
            </button>
            </div>
        </Card>
        )}

      <Card>
        {tables.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">
            У цьому ресторані поки немає столиків.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={tables.map((table) => table.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {tables.map((table) => (
                    <SortableTableCard
                        key={table.id}
                        table={table}
                        onEdit={handleEditClick}
                        onDelete={setDeletingTable}
                    />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {reorderMutation.isPending && (
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Зберігаємо новий порядок...
          </p>
        )}
      </Card>
    </div>
  );
};

export default RestaurantTablesPage;
