
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';

import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/common/Input';
import Loading from '@/components/common/Loading';
import { restaurantService } from '@/services/restaurantService';
import {
  restaurantSchema,
  type RestaurantFormData,
} from '@/schemas/restaurant.schema';

const RestaurantEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RestaurantFormData>({
    resolver: zodResolver(restaurantSchema),
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['restaurant', id],
    queryFn: () => restaurantService.getById(id!),
    enabled: Boolean(id),
  });

  useEffect(() => {
    if (data) {
      reset({
        name: data.name,
        description: data.description ?? '',
        address: data.address,
        phone: data.phone ?? '',
        imageUrl: data.imageUrl ?? '',
      });
    }
  }, [data, reset]);

  const mutation = useMutation({
    mutationFn: (formData: RestaurantFormData) =>
      restaurantService.update(id!, {
        ...formData,
        description: formData.description || undefined,
        phone: formData.phone || undefined,
        imageUrl: formData.imageUrl || undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['restaurants'],
      });
      await queryClient.invalidateQueries({
        queryKey: ['restaurant', id],
      });
      toast.success('Ресторан успішно оновлено');
      navigate('/restaurants');
    },
    onError: () => {
      toast.error('Не вдалося оновити ресторан');
    },
  });

  if (isLoading) return <Loading />;

  if (isError || !data) {
    return (
      <Card>
        <p className="text-red-600">
          Не вдалося завантажити ресторан.
        </p>
        <Button onClick={() => navigate('/restaurants')}>
          До списку ресторанів
        </Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Редагувати ресторан</h1>

      <Card>
        <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
          <Input
            label="Назва ресторану"
            error={errors.name?.message}
            {...register('name')}
          />

          <div>
            <label className="mb-1 block text-sm font-medium">Опис</label>
            <textarea
              {...register('description')}
              rows={4}
              className="w-full rounded-lg border border-gray-300 p-3"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <Input
            label="Адреса"
            error={errors.address?.message}
            {...register('address')}
          />

          <Input
            label="Телефон"
            error={errors.phone?.message}
            {...register('phone')}
          />

          <Input
            label="Посилання на зображення"
            error={errors.imageUrl?.message}
            {...register('imageUrl')}
          />

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Збереження...' : 'Зберегти зміни'}
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/restaurants')}
            >
              Скасувати
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default RestaurantEditPage;
