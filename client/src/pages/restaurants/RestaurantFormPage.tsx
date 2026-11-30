
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';

import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/common/Input';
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

const RestaurantFormPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [cropImage, setCropImage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const {
    register,
    control,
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
    mutationFn: async ({
      formData,
      imageFile,
    }: {
      formData: RestaurantFormData;
      imageFile: File | null;
    }) => {
      const restaurant = await restaurantService.create({
        ...formData,
        description: formData.description || undefined,
        phone: formData.phone || undefined,
        imageUrl: imageFile ? undefined : formData.imageUrl || undefined,
      });

      if (imageFile) {
        await restaurantService.uploadImage(restaurant.id, imageFile);
      }

      return restaurant;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['restaurants'],
      });

      toast.success('Ресторан успішно створено!');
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

  const onSubmit = (data: RestaurantFormData) => {
    mutation.mutate({
      formData: data,
      imageFile: selectedImage,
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
            label="Посилання на зображення (необов'язково)"
            placeholder="https://example.com/image.jpg"
            error={errors.imageUrl?.message}
            {...register('imageUrl')}
          />

          <div className="space-y-3">
            <label className="block text-sm font-medium">
              Або виберіть фото з пристрою
            </label>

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
                  Попередній перегляд:
                </p>
                <img
                  src={imagePreview}
                  alt="Попередній перегляд фото ресторану"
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
                  Видалити вибране фото
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" disabled={mutation.isPending || Boolean(cropImage)}>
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
