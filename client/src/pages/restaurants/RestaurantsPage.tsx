
import { useState } from 'react';
import { Link } from 'react-router';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Loading from '@/components/common/Loading';
import Table from '@/components/common/Table';
import { restaurantService } from '@/services/restaurantService';
import type { Restaurant } from '@/types/restaurant';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const RestaurantsPage = () => {
  const [page, setPage] = useState(1);
  const limit = 5;

  const queryClient = useQueryClient();

const deleteMutation = useMutation({
  mutationFn: (id: string) => restaurantService.delete(id),
  onSuccess: async () => {
    await queryClient.invalidateQueries({
      queryKey: ['restaurants'],
    });
    toast.success('Ресторан видалено');
  },
  onError: () => {
    toast.error('Не вдалося видалити ресторан');
  },
});

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['restaurants', page],
    queryFn: () => restaurantService.getAll({ page, limit }),
  });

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
                className="text-blue-600 hover:underline"
            >
                Редагувати
            </Link>

            <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => {
                const confirmed = window.confirm(
                    `Ви впевнені, що хочете видалити ресторан "${restaurant.name}"?`,
                );

                if (confirmed) {
                    deleteMutation.mutate(restaurant.id);
                }
                }}
                className="text-red-600 hover:underline disabled:opacity-50"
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
        <p className="text-red-600">
          Не вдалося завантажити ресторани:{' '}
          {error instanceof Error ? error.message : 'Невідома помилка'}
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Ресторани</h1>
          <p className="text-gray-500">Список ресторанів TableBook</p>
        </div>

        <Link to="/restaurants/new">
          <Button>Додати ресторан</Button>
        </Link>
      </div>

      <Card>
        <Table
          columns={columns}
          data={data?.data ?? []}
          keyField="id"
          emptyMessage="Ресторанів поки немає"
        />

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Сторінка {data?.pagination.page ?? 1} із{' '}
            {data?.pagination.totalPages ?? 1}
          </p>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Назад
            </Button>

            <Button
              variant="secondary"
              disabled={page >= (data?.pagination.totalPages ?? 1)}
              onClick={() => setPage((current) => current + 1)}
            >
              Далі
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default RestaurantsPage;
