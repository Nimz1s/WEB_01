
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';

import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/common/Input';
import { restaurantService } from '@/services/restaurantService';
import {
  restaurantSchema,
  type RestaurantFormData,
} from '@/schemas/restaurant.schema';

const RestaurantFormPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RestaurantFormData>({
    resolver: zodResolver(restaurantSchema),
    defaultValues: {
      name: '',
      description: '',
      address: '',
      phone: '',
      imageUrl: '',
    },
  });

  const mutation = useMutation({
    mutationFn: restaurantService.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['restaurants'],
      });

      toast.success('Ресторан успішно створено');
      navigate('/restaurants');
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Не вдалося створити ресторан',
      );
    },
  });

  const onSubmit = (data: RestaurantFormData) => {
    mutation.mutate({
      ...data,
      description: data.description || undefined,
      phone: data.phone || undefined,
      imageUrl: data.imageUrl || undefined,
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Додати ресторан</h1>
        <p className="text-gray-500">
          Заповніть інформацію про новий ресторан
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Назва ресторану"
            placeholder="Наприклад, Bella Italia"
            error={errors.name?.message}
            {...register('name')}
          />

          <div>
            <label className="mb-1 block text-sm font-medium">
              Опис
            </label>
            <textarea
              {...register('description')}
              rows={4}
              placeholder="Короткий опис ресторану"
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
            placeholder="Khreshchatyk Street 10, Kyiv"
            error={errors.address?.message}
            {...register('address')}
          />

          <Input
            label="Телефон"
            placeholder="+380501234567"
            error={errors.phone?.message}
            {...register('phone')}
          />

          <Input
            label="Посилання на зображення"
            placeholder="https://example.com/image.jpg"
            error={errors.imageUrl?.message}
            {...register('imageUrl')}
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Збереження...' : 'Створити ресторан'}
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

export default RestaurantFormPage;
