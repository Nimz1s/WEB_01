
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';


import api from '@/services/api';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import toast from 'react-hot-toast';

import {
  registerSchema,
  type RegisterFormData,
} from '@/schemas/auth.schema';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setServerError('');

    try {
      const userData = {
        name: data.name,
        email: data.email,
        password: data.password,
      };

      await api.post('/auth/register', userData);

      toast.success('Реєстрація успішна! Тепер увійдіть.');

      navigate('/login', { replace: true });
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'response' in error
      ) {
        const response = (
          error as {
            response?: {
              data?: { message?: string };
            };
          }
        ).response;

        toast.error('Не вдалося зареєструватися');

        setServerError(
          response?.data?.message ||
            'Не вдалося зареєструватися. Спробуйте ще раз.',
        );
      } else {
        setServerError('Помилка з’єднання із сервером.');
      }
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <h1 className="mb-2 text-center text-2xl font-bold text-gray-900 dark:text-white">
          Створення акаунта
        </h1>

        <p className="mb-6 text-center text-gray-600 dark:text-gray-400">
          Зареєструйтеся у TableBook
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Ім'я"
            placeholder="Ваше ім'я"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />

          <Input
            label="Електронна пошта"
            type="email"
            placeholder="example@email.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Пароль"
            type="password"
            placeholder="Мінімум 8 символів"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />

          <Input
            label="Підтвердження пароля"
            type="password"
            placeholder="Повторіть пароль"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          {serverError && (
            <p className="text-sm text-red-500" role="alert">
              {serverError}
            </p>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? 'Реєстрація...' : 'Зареєструватися'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          Уже маєте акаунт?{' '}
          <Link
            to="/login"
            className="font-medium text-primary-600 hover:underline"
          >
            Увійти
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default RegisterPage;
