
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { bookingService } from '@/services/bookingService';
import type { BookingStatus } from '@/services/bookingService';

import Card from '@/components/common/Card';
import Badge from '@/components/common/Badge';
import Loading from '@/components/common/Loading';
import Button from '@/components/common/Button';

import { AnimatePresence, motion } from 'motion/react';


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

const formatDate = (value: string) =>
  new Date(value).toLocaleString('uk-UA', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const MyBookingsPage = () => {
  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const cancelMutation = useMutation({
    mutationFn: bookingService.cancel,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['my-bookings'],
      });

      setBookingToCancel(null);
    },
  });

  const {
    data: bookings = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: bookingService.getMyBookings,
  });

  if (isLoading) {
    return <Loading text="Завантаження ваших бронювань..." />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <Card className="text-center">
          <p className="mb-4 text-red-600">
            Не вдалося завантажити бронювання.
          </p>
          <Button onClick={() => refetch()}>
            Спробувати ще раз
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Мої бронювання
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Переглядайте історію та статус ваших бронювань.
        </p>
      </div>

      <div className="mb-6">
        <Card>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Усього бронювань
          </p>
          <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">
            {bookings.length}
          </p>
        </Card>
      </div>

      {bookings.length === 0 ? (
        <Card className="py-10 text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            У вас поки немає бронювань
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Забронюйте столик у ресторані, щоб він з'явився тут.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking.id}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {booking.table.restaurant.name}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {booking.table.restaurant.address}
                  </p>
                </div>

                <div>
                  <Badge variant={statusVariants[booking.status]}>
                    {statusLabels[booking.status]}
                  </Badge>
                </div>
              </div>

              <div className="mt-5 grid gap-3 text-sm text-gray-700 dark:text-gray-300 sm:grid-cols-2">
                <p>
                  <strong>Столик:</strong> №{booking.table.number}
                </p>
                <p>
                  <strong>Кількість гостей:</strong> {booking.guests}
                </p>
                <p>
                  <strong>Початок:</strong> {formatDate(booking.startsAt)}
                </p>
                <p>
                  <strong>Завершення:</strong> {formatDate(booking.endsAt)}
                </p>
              </div>

              {(booking.status === 'PENDING' || booking.status === 'CONFIRMED') && (
                <div className="mt-4">
                    <Button
                    variant="danger"
                    onClick={() => setBookingToCancel(booking.id)}
                    >
                    Скасувати бронювання
                    </Button>
                </div>
               )}
            </Card>
          ))}
        </div>
      
      )}

      {bookingToCancel && (
        <AnimatePresence>
            {bookingToCancel && (
                <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                >
                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="cancel-booking-title"
                    className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800"
                    initial={{ opacity: 0, scale: 0.9, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                    <h2
                    id="cancel-booking-title"
                    className="text-xl font-bold text-gray-900 dark:text-white"
                    >
                    Скасувати бронювання?
                    </h2>

                    <p className="mt-3 text-gray-600 dark:text-gray-300">
                    Ви впевнені, що хочете скасувати це бронювання?
                    </p>

                    {cancelMutation.isError && (
                    <p className="mt-3 text-sm text-red-600">
                        Не вдалося скасувати бронювання. Спробуйте ще раз.
                    </p>
                    )}

                    <div className="mt-6 flex justify-end gap-3">
                    <Button
                        variant="outline"
                        disabled={cancelMutation.isPending}
                        onClick={() => setBookingToCancel(null)}
                    >
                        Ні, залишити
                    </Button>

                    <Button
                        variant="danger"
                        disabled={cancelMutation.isPending}
                        onClick={() => cancelMutation.mutate(bookingToCancel)}
                    >
                        {cancelMutation.isPending
                        ? 'Скасовуємо...'
                        : 'Так, скасувати'}
                    </Button>
                    </div>
                </motion.div>
                </motion.div>
            )}
            </AnimatePresence>
      )}
    </div>
  );
};

export default MyBookingsPage;

