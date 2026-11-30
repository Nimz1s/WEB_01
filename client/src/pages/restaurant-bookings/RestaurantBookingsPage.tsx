
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { restaurantService } from '@/services/restaurantService';
import { bookingService } from '@/services/bookingService';
import type {
  BookingStatus,
  RestaurantBooking,
} from '@/services/bookingService';

import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Badge from '@/components/common/Badge';
import Loading from '@/components/common/Loading';

import useAuthStore from '@/stores/authStore';
import { connectSocket } from '@/services/socket';

import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';



const statusLabels: Record<BookingStatus, string> = {
  PENDING: 'Очікує підтвердження',
  CONFIRMED: 'Підтверджено',
  CANCELLED: 'Скасовано',
  COMPLETED: 'Завершено',
};

const statusVariants: Record<
  BookingStatus,
  'success' | 'warning' | 'danger' | 'info'
> = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  CANCELLED: 'danger',
  COMPLETED: 'info',
};

type StatusFilter = 'ALL' | BookingStatus;


const formatDate = (value: string) =>
  new Date(value).toLocaleString('uk-UA', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const RestaurantBookingsPage = () => {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);

  const [restaurantId, setRestaurantId] = useState('');
  const [message, setMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
  new Date(),
);

  const restaurantsQuery = useQuery({
    queryKey: ['my-restaurants'],
    queryFn: restaurantService.getMyRestaurants,
  });

  const restaurants = restaurantsQuery.data ?? [];

  useEffect(() => {
    if (!restaurantId && restaurants.length > 0) {
      setRestaurantId(restaurants[0].id);
    }
  }, [restaurantId, restaurants]);

  const bookingsQuery = useQuery({
    queryKey: ['restaurant-bookings', restaurantId],
    queryFn: () => bookingService.getRestaurantBookings(restaurantId),
    enabled: Boolean(restaurantId),
  });

  const bookings = bookingsQuery.data ?? [];

const filteredBookings = bookings.filter((booking) => {
  const matchesStatus =
    statusFilter === 'ALL' || booking.status === statusFilter;

  const search = searchQuery.trim().toLowerCase();

  const matchesSearch =
    !search ||
    booking.user.name.toLowerCase().includes(search) ||
    booking.user.email.toLowerCase().includes(search) ||
    String(booking.table.number).includes(search);

  return matchesStatus && matchesSearch;
});

const bookingsForSelectedDate = selectedDate
  ? bookings.filter((booking) => {
      const bookingDate = new Date(booking.startsAt);

      return (
        bookingDate.getFullYear() === selectedDate.getFullYear() &&
        bookingDate.getMonth() === selectedDate.getMonth() &&
        bookingDate.getDate() === selectedDate.getDate()
      );
    })
  : [];


const bookingDates = bookings.map(
  (booking) => new Date(booking.startsAt),
);

const daysWithBookings = bookingDates.map((date) => ({
  from: date,
  to: date,
}));

const bookingStats = [
  {
    name: 'Очікують',
    value: bookings.filter((booking) => booking.status === 'PENDING').length,
    color: '#F59E0B',
  },
  {
    name: 'Підтверджені',
    value: bookings.filter((booking) => booking.status === 'CONFIRMED').length,
    color: '#10B981',
  },
  {
    name: 'Скасовані',
    value: bookings.filter((booking) => booking.status === 'CANCELLED').length,
    color: '#EF4444',
  },
  {
    name: 'Завершені',
    value: bookings.filter((booking) => booking.status === 'COMPLETED').length,
    color: '#6366F1',
  },
];

const totalBookings = bookings.length;

  useEffect(() => {
  if (!accessToken || !restaurantId) return;

  const socket = connectSocket(accessToken);

  const joinRestaurant = () => {
    socket.emit(
      'join:restaurant',
      restaurantId,
      (response: { success: boolean; message: string }) => {
        if (response.success) {
          console.log('Socket.IO:', response.message);
        } else {
          console.error('Socket.IO:', response.message);
        }
      },
    );
  };

  const handleNewBooking = () => {
    queryClient.invalidateQueries({
      queryKey: ['restaurant-bookings', restaurantId],
    });
  };

  socket.on('connect', joinRestaurant);
  socket.on('booking:new', handleNewBooking);

  if (socket.connected) {
    joinRestaurant();
  }

  return () => {
    socket.off('connect', joinRestaurant);
    socket.off('booking:new', handleNewBooking);
  };
}, [accessToken, restaurantId, queryClient]);

  const statusMutation = useMutation({
    mutationFn: ({
      bookingId,
      status,
    }: {
      bookingId: string;
      status: BookingStatus;
    }) => bookingService.updateStatus(bookingId, status),

    onSuccess: async () => {
      setMessage('Статус бронювання успішно змінено.');

      await queryClient.invalidateQueries({
        queryKey: ['restaurant-bookings', restaurantId],
      });
    },

    onError: (error: unknown) => {
      const apiError = error as {
        response?: { data?: { message?: string } };
      };

      setMessage(
        apiError.response?.data?.message ||
          'Не вдалося змінити статус бронювання.',
      );
    },
  });

  const handleStatusChange = (
    booking: RestaurantBooking,
    status: BookingStatus,
  ) => {
    const action = status === 'CONFIRMED' ? 'підтвердити' : 'скасувати';

    if (!window.confirm(`Ви впевнені, що хочете ${action} це бронювання?`)) {
      return;
    }

    setMessage('');
    statusMutation.mutate({
      bookingId: booking.id,
      status,
    });
  };

  if (restaurantsQuery.isLoading) {
    return <Loading text="Завантаження ресторанів..." />;
  }

  if (restaurantsQuery.isError) {
    return (
      <Card>
        <p className="text-red-500">
          Не вдалося завантажити ваші ресторани.
        </p>
      </Card>
    );
  }

  if (restaurants.length === 0) {
    return (
      <Card>
        <h1 className="text-xl font-semibold">Бронювання ресторану</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          У вашому акаунті поки немає ресторанів.
        </p>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Керування бронюваннями
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Переглядайте та обробляйте бронювання ваших ресторанів.
        </p>
      </div>

      <Card>
        <label className="mb-2 block text-sm font-medium">
          Оберіть ресторан
        </label>

        <select
          value={restaurantId}
          onChange={(event) => {
            setRestaurantId(event.target.value);
            setMessage('');
          }}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
        >
          {restaurants.map((restaurant) => (
            <option key={restaurant.id} value={restaurant.id}>
              {restaurant.name}
            </option>
          ))}
        </select>
      </Card>

      {message && (
        <p className="text-sm text-primary-600" role="status">
          {message}
        </p>
      )}

      {bookingsQuery.isLoading && (
        <Loading text="Завантаження бронювань..." />
      )}

      {bookingsQuery.isError && (
        <Card>
          <p className="text-red-500">
            Не вдалося завантажити бронювання.
          </p>
        </Card>
      )}

      {bookingsQuery.data && (
  <div className="space-y-4">
    <Card>
  <h2 className="mb-4 text-xl font-semibold">
    Статистика бронювань
  </h2>

  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    {bookingStats.map((stat) => (
      <div
        key={stat.name}
        className="rounded-lg bg-gray-100 p-4 dark:bg-gray-800"
      >
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {stat.name}
        </p>
        <p className="mt-1 text-2xl font-bold">
          {stat.value}
        </p>
      </div>
    ))}
  </div>

  <div className="mt-6 h-72 w-full">
    {totalBookings > 0 ? (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={bookingStats.filter((stat) => stat.value > 0)}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label
          >
            {bookingStats
              .filter((stat) => stat.value > 0)
              .map((stat) => (
                <Cell key={stat.name} fill={stat.color} />
              ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    ) : (
      <div className="flex h-full items-center justify-center text-gray-500">
        Поки немає даних для діаграми.
      </div>
    )}
  </div>
</Card>
<Card>
  <h2 className="mb-4 text-xl font-semibold">
    Календар бронювань
  </h2>

  <div className="flex flex-col items-center gap-4 md:flex-row md:items-start">
    <DayPicker
      mode="single"
      selected={selectedDate}
      onSelect={setSelectedDate}
      modifiers={{
        booked: daysWithBookings,
      }}
      modifiersClassNames={{
        booked: 'bg-primary-200 font-bold text-primary-800 rounded-full',
      }}
      className="rounded-lg"
    />

    <div className="w-full flex-1">
      <h3 className="mb-3 text-lg font-semibold">
        Бронювання на {selectedDate?.toLocaleDateString('uk-UA')}
      </h3>

      {bookingsForSelectedDate.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          На цю дату бронювань немає.
        </p>
      ) : (
        <div className="space-y-3">
          {bookingsForSelectedDate.map((booking) => (
            <div
              key={booking.id}
              className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
            >
              <p className="font-medium">{booking.user.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {new Date(booking.startsAt).toLocaleTimeString('uk-UA', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                {' · '}
                Столик №{booking.table.number}
                {' · '}
                {booking.guests} гостей
              </p>
              <Badge variant={statusVariants[booking.status]}>
                {statusLabels[booking.status]}
              </Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
</Card>
    <h2 className="text-xl font-semibold">
      Усього бронювань: {bookings.length}
    </h2>

    <input
      type="text"
      value={searchQuery}
      onChange={(event) => setSearchQuery(event.target.value)}
      placeholder="Пошук за ім'ям, email або номером столика..."
      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 dark:border-gray-600 dark:bg-gray-800"
    />

    <div className="flex flex-wrap gap-2">
      {([
        ['ALL', 'Усі'],
        ['PENDING', 'Очікують'],
        ['CONFIRMED', 'Підтверджені'],
        ['CANCELLED', 'Скасовані'],
        ['COMPLETED', 'Завершені'],
      ] as [StatusFilter, string][]).map(([status, label]) => (
        <Button
          key={status}
          size="sm"
          variant={statusFilter === status ? 'primary' : 'secondary'}
          onClick={() => setStatusFilter(status)}
        >
          {label}
        </Button>
      ))}
    </div>

    <p className="text-sm text-gray-500 dark:text-gray-400">
      Знайдено бронювань: {filteredBookings.length}
    </p>

        {filteredBookings.length === 0 ? (
  <Card>
    <p className="text-gray-600 dark:text-gray-300">
      За вашим запитом бронювань не знайдено.
    </p>
  </Card>
            ) : (
            filteredBookings.map((booking) => (
                <Card key={booking.id}>
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-semibold">
                        {booking.user.name}
                        </h3>

                        <Badge variant={statusVariants[booking.status]}>
                        {statusLabels[booking.status]}
                        </Badge>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Email: {booking.user.email}
                    </p>

                    <p className="text-sm">
                        Столик №{booking.table.number}
                        {' · '}
                        Гостей: {booking.guests}
                    </p>

                    <div className="text-sm text-gray-600 dark:text-gray-300">
                        <p>Початок: {formatDate(booking.startsAt)}</p>
                        <p>Завершення: {formatDate(booking.endsAt)}</p>
                    </div>
                    </div>

                    {booking.status === 'PENDING' && (
                    <div className="flex flex-col gap-2 sm:min-w-40">
                        <Button
                        size="sm"
                        disabled={statusMutation.isPending}
                        onClick={() => handleStatusChange(booking, 'CONFIRMED')}
                        >
                        Підтвердити
                        </Button>

                        <Button
                        size="sm"
                        variant="danger"
                        disabled={statusMutation.isPending}
                        onClick={() => handleStatusChange(booking, 'CANCELLED')}
                        >
                        Скасувати
                        </Button>
                    </div>
                    )}
                </div>
                </Card>
            ))
            )}
        </div>
      )}
    </div>
  );
};

export default RestaurantBookingsPage;
