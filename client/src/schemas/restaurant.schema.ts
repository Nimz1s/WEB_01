
import { z } from 'zod';

const getPlainTextLength = (html: string) => {
  const text = html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");

  return text.trim().length;
};

export const restaurantSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Назва повинна містити щонайменше 2 символи')
    .max(100, 'Назва занадто довга'),

  description: z.string()
    .trim()
    .refine(
      (value) => getPlainTextLength(value) <= 1000,
      'Опис не повинен перевищувати 1000 символів',
    )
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
