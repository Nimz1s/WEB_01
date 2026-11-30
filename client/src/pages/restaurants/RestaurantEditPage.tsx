
import { useEffect, useState } from 'react';
import type React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';

import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/common/Input';
import Loading from '@/components/common/Loading';
import ImageCropper from '@/components/common/ImageCropper';
import { restaurantService } from '@/services/restaurantService';
import {
  restaurantSchema,
  type RestaurantFormData,
} from '@/schemas/restaurant.schema';

import { useForm, Controller } from 'react-hook-form';
import RichTextEditor from '@/components/common/RichTextEditor';

const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const getImageUrl = (url: string | null | undefined) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;

  const serverUrl = (
    import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
  ).replace(/\/api\/?$/, '');

  return `${serverUrl}${url.startsWith('/') ? '' : '/'}${url}`;
};

const RestaurantEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [cropImage, setCropImage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const {
    register,
    control,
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
    mutationFn: async ({
      formData,
      imageFile,
    }: {
      formData: RestaurantFormData;
      imageFile: File | null;
    }) => {
      const restaurant = await restaurantService.update(id!, {
        ...formData,
        description: formData.description || undefined,
        phone: formData.phone || undefined,
        imageUrl: formData.imageUrl || undefined,
      });

      if (imageFile) {
        await restaurantService.uploadImage(id!, imageFile);
      }

      return restaurant;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['restaurants'],
      });
      await queryClient.invalidateQueries({
        queryKey: ['restaurant', id],
      });

      toast.success('Ресторан успішно оновлено!');
      navigate('/restaurants');
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Не вдалося оновити ресторан',
      );
    },
  });

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Дозволені лише JPG, PNG та WEBP зображення');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Максимальний розмір зображення — 5 МБ');
      event.target.value = '';
      return;
    }

    try {
      setCropImage(await fileToDataUrl(file));
      setImagePreview(null);
      setSelectedImage(null);
    } catch {
      toast.error('Не вдалося прочитати зображення');
    }

    event.target.value = '';
  };

  const handleCrop = async (file: File) => {
    setSelectedImage(file);
    setImagePreview(await fileToDataUrl(file));
    setCropImage(null);
  };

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
        <form
          onSubmit={handleSubmit((values) =>
            mutation.mutate({
              formData: values,
              imageFile: selectedImage,
            }),
          )}
          className="space-y-4"
        >
          <Input
            label="Назва ресторану"
            error={errors.name?.message}
            {...register('name')}
          />

          <div>
            <label className="mb-1 block text-sm font-medium">
              Опис ресторану
            </label>

            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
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

          <div className="space-y-3">
            <label className="block text-sm font-medium">
              Змінити фото ресторану
            </label>

            {!selectedImage && data.imageUrl && (
              <div>
                <p className="mb-2 text-sm text-gray-500">
                  Поточне зображення:
                </p>
                <img
                  src={getImageUrl(data.imageUrl)}
                  alt="Поточне фото ресторану"
                  className="max-h-64 w-full rounded-lg object-contain"
                />
              </div>
            )}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="block w-full text-sm"
            />

            <p className="text-xs text-gray-500">
              JPG, PNG або WEBP. Максимальний розмір — 5 МБ.
            </p>

            {cropImage && (
              <ImageCropper
                imageSrc={cropImage}
                onCrop={handleCrop}
                onCancel={() => setCropImage(null)}
              />
            )}

            {imagePreview && (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  Попередній перегляд нового фото:
                </p>
                <img
                  src={imagePreview}
                  alt="Попередній перегляд нового фото"
                  className="max-h-64 w-full rounded-lg object-contain"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setSelectedImage(null);
                  }}
                  className="text-sm text-red-600 hover:underline"
                >
                  Скасувати нове фото
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              disabled={mutation.isPending || Boolean(cropImage)}
            >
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
