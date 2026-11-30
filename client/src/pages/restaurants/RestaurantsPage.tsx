
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Loading from '@/components/common/Loading';
import Table from '@/components/common/Table';
import { restaurantService } from '@/services/restaurantService';
import type { Restaurant } from '@/types/restaurant';
import {
  useMutation,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AnimatePresence, motion } from 'motion/react';

const RestaurantsPage = () => {
  const limit = 5;
  const [restaurantToDelete, setRestaurantToDelete] =
    useState<Restaurant | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => restaurantService.delete(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['restaurants'] });
      toast.success('Ресторан видалено');
    },
    onError: () => {
      toast.error('Не вдалося видалити ресторан');
    },
  });

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    } = useInfiniteQuery({
    queryKey: ['restaurants', 'infinite'],
    queryFn: ({ pageParam }) =>
      restaurantService.getAll({ page: pageParam, limit }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.pagination.page + 1;

      return nextPage <= lastPage.pagination.totalPages
        ? nextPage
        : undefined;
    },
  });

  useEffect(() => {
    const target = loadMoreRef.current;

    if (!target || !hasNextPage || isFetchingNextPage) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextPage();
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const columns = [
    {
      key: 'name',
      header: 'Назва',
    },
    {
      key: 'address',
      header: 'Адреса',
    },
    {
      key: 'phone',
      header: 'Телефон',
    },
    {
      key: 'actions',
      header: 'Дії',
      render: (restaurant: Restaurant) => (
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/restaurants/${restaurant.id}/edit`}
            className="font-medium text-blue-700 hover:text-blue-900 hover:underline dark:text-blue-300 dark:hover:text-blue-200"
          >
            Редагувати
          </Link>

          <Link
            to={`/restaurants/${restaurant.id}/tables`}
            className="font-medium text-green-700 hover:text-green-900 hover:underline dark:text-green-300 dark:hover:text-green-200"
          >
            Столики
          </Link>

          <button
            type="button"
            disabled={deleteMutation.isPending}
            onClick={() => setRestaurantToDelete(restaurant)}
            className="font-medium text-red-700 hover:text-red-900 hover:underline disabled:opacity-50 dark:text-red-300 dark:hover:text-red-200"
          >
            Видалити
          </button>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return (
      <Card>
        <p className="text-red-600 dark:text-red-300">
          Не вдалося завантажити ресторани:{' '}
          {error instanceof Error ? error.message : 'Невідома помилка'}
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6 text-gray-900 dark:text-gray-100">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Ресторани
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Список ресторанів TableBook
          </p>
        </div>

        <Link to="/restaurants/new">
          <Button>Додати ресторан</Button>
        </Link>
      </div>

      <Card>
        <Table
          columns={columns}
          data={data?.pages.flatMap((page) => page.data) ?? []}
          keyField="id"
          emptyMessage="Ресторанів поки немає"
        />

        <div ref={loadMoreRef} className="flex justify-center py-4">
          {isFetchingNextPage && (
            <p className="text-sm text-gray-500">
              Завантаження...
            </p>
          )}

          {!hasNextPage && (data?.pages[0]?.data.length ?? 0) > 0 && (
            <p className="text-sm text-gray-500">
              Усі ресторани завантажено
            </p>
          )}
        </div>
            </Card>

      <AnimatePresence>
        {restaurantToDelete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              if (!deleteMutation.isPending) {
                setRestaurantToDelete(null);
              }
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-restaurant-title"
              className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800"
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(event) => event.stopPropagation()}
            >
              <h2
                id="delete-restaurant-title"
                className="text-xl font-bold text-gray-900 dark:text-white"
              >
                Видалити ресторан?
              </h2>

              <p className="mt-3 text-gray-600 dark:text-gray-300">
                Ви впевнені, що хочете видалити ресторан{' '}
                <strong>{restaurantToDelete.name}</strong>?
                Цю дію неможливо скасувати.
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <Button
                  variant="secondary"
                  disabled={deleteMutation.isPending}
                  onClick={() => setRestaurantToDelete(null)}
                >
                  Скасувати
                </Button>

                <Button
                  variant="danger"
                  disabled={deleteMutation.isPending}
                  onClick={() => {
                    deleteMutation.mutate(restaurantToDelete.id, {
                      onSuccess: () => setRestaurantToDelete(null),
                    });
                  }}
                >
                  {deleteMutation.isPending
                    ? 'Видалення...'
                    : 'Видалити'}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RestaurantsPage;
