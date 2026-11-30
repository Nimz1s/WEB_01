import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { restaurantService } from '@/services/restaurantService';
import { bookingService } from '@/services/bookingService';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/common/Input';

const BookingPage = () => {
  const user = useAuthStore((state) => state.user);

  const [restaurantId, setRestaurantId] = useState('');
  const [tableId, setTableId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [guests, setGuests] = useState(2);
  const [message, setMessage] = useState('');

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: () => restaurantService.getAll({ limit: 100 }),
  });

  const tablesQuery = useQuery({
    queryKey: ['tables'],
    queryFn: bookingService.getTables,
  });

  const tables = (tablesQuery.data ?? []).filter(
    (table) => table.restaurantId === restaurantId && table.isActive,
  );

  const selectedTable = tables.find((table) => table.id === tableId);

  const bookingMutation = useMutation({
    mutationFn: bookingService.create,
    onSuccess: () => {
      setMessage('Бронювання успішно створено!');
      setTableId('');
      setStartTime('');
      setEndTime('');
      setGuests(2);
    },
    onError: (error: any) => {
      setMessage(
        error.response?.data?.message || 'Не вдалося створити бронювання.',
      );
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');

    if (!date || !startTime || !endTime || !tableId) {
      setMessage('Заповніть усі поля.');
      return;
    }

    const startsAt = new Date(`${date}T${startTime}`);
    const endsAt = new Date(`${date}T${endTime}`);

    if (startsAt <= new Date() || endsAt <= startsAt) {
      setMessage('Перевірте дату та час бронювання.');
      return;
    }

    if (!selectedTable || guests > selectedTable.capacity) {
      setMessage('Кількість гостей перевищує місткість столика.');
      return;
    }

    bookingMutation.mutate({
      tableId,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      guests,
    });
  };

  if (user?.role !== 'CUSTOMER') {
    return (
      <Card>
        <h1 className="text-xl font-semibold">Бронювання столика</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Ця сторінка доступна лише користувачам із роллю CUSTOMER.
        </p>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">
        Забронювати столик
      </h1>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Ресторан
            </label>
            <select
              value={restaurantId}
              onChange={(event) => {
                setRestaurantId(event.target.value);
                setTableId('');
              }}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              required
            >
              <option value="">Оберіть ресторан</option>
              {(restaurantsQuery.data?.data ?? []).map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
            {restaurantsQuery.isLoading && <p>Завантаження ресторанів...</p>}
            {restaurantsQuery.isError && (
              <p className="mt-1 text-sm text-red-500">
                Не вдалося завантажити ресторани.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Столик
            </label>
            <select
              value={tableId}
              onChange={(event) => setTableId(event.target.value)}
              disabled={!restaurantId || tablesQuery.isLoading}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800"
              required
            >
              <option value="">Оберіть столик</option>
              {tables.map((table) => (
                <option key={table.id} value={table.id}>
                  Столик №{table.number} — до {table.capacity} гостей
                </option>
              ))}
            </select>
            {tablesQuery.isError && (
              <p className="mt-1 text-sm text-red-500">
                Не вдалося завантажити столики.
              </p>
            )}
            {restaurantId && !tablesQuery.isLoading && tables.length === 0 && (
              <p className="mt-1 text-sm text-gray-500">
                У цьому ресторані поки немає доступних столиків.
              </p>
            )}
          </div>

          <Input
            label="Дата"
            type="date"
            value={date}
            min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 10)}
            onChange={(event) => setDate(event.target.value)}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Час початку"
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              required
            />
            <Input
              label="Час завершення"
              type="time"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              required
            />
          </div>

          <Input
            label="Кількість гостей"
            type="number"
            min={1}
            max={selectedTable?.capacity ?? undefined}
            value={guests}
            onChange={(event) => setGuests(Number(event.target.value))}
            required
          />

          {selectedTable && (
            <p className="text-sm text-gray-500">
              Місткість столика: {selectedTable.capacity} гостей.
            </p>
          )}

          {message && (
            <p className="text-sm text-primary-600" role="status">
              {message}
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={bookingMutation.isPending}
          >
            {bookingMutation.isPending
              ? 'Створення бронювання...'
              : 'Забронювати'}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default BookingPage;
