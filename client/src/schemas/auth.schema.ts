
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('Введіть коректну електронну пошту'),
  password: z.string().min(8, 'Пароль повинен містити щонайменше 8 символів'),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "Ім'я повинно містити щонайменше 2 символи")
      .max(50, "Ім'я занадто довге"),
    email: z.email('Введіть коректну електронну пошту'),
    password: z
      .string()
      .min(8, 'Пароль повинен містити щонайменше 8 символів'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Паролі не збігаються',
    path: ['confirmPassword'],
  });

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
