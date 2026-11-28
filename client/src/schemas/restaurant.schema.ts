
import { z } from 'zod';

export const restaurantSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Назва повинна містити щонайменше 2 символи')
    .max(100, 'Назва занадто довга'),

  description: z.string()
    .trim()
    .max(1000, 'Опис занадто довгий')
    .optional(),

  address: z.string()
    .trim()
    .min(5, 'Введіть коректну адресу'),

  phone: z.string()
    .trim()
    .max(30, 'Номер телефону занадто довгий')
    .optional(),

  imageUrl: z.union([
    z.literal(''),
    z.string().url('Введіть коректне посилання на зображення'),
  ]).optional(),
});

export type RestaurantFormData = z.infer<typeof restaurantSchema>;
