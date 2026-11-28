
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import api from '@/services/api';
import useAuthStore from '@/stores/authStore';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import toast from 'react-hot-toast';

import {
  loginSchema,
  type LoginFormData,
} from '@/schemas/auth.schema';

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: 'CUSTOMER' | 'RESTAURANT_ADMIN' | 'SYSTEM_ADMIN';
  };
}

const LoginPage = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError('');

    try {
      const response = await api.post<LoginResponse>(
        '/auth/login',
        data,
      );

      const { user, accessToken, refreshToken } = response.data;

      login(user, accessToken, refreshToken);
      toast.success(`Вітаємо, ${user.name}!`);
      navigate('/dashboard', { replace: true });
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

        toast.error('Не вдалося увійти');

        setError('root', {
          message:
            response?.data?.message ||
            'Не вдалося увійти. Перевірте введені дані.',
        });
      } else {
        setServerError('Помилка з’єднання із сервером.');
      }
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <h1 className="mb-2 text-center text-2xl font-bold text-gray-900 dark:text-white">
          Вхід до TableBook
        </h1>

        <p className="mb-6 text-center text-gray-600 dark:text-gray-400">
          Увійдіть у свій обліковий запис
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            placeholder="Ваш пароль"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />

          {(errors.root?.message || serverError) && (
            <p className="text-sm text-red-500" role="alert">
              {errors.root?.message || serverError}
            </p>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? 'Вхід...' : 'Увійти'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          Ще не маєте облікового запису?{' '}
          <Link
            to="/register"
            className="font-medium text-primary-600 hover:underline"
          >
            Зареєструватися
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default LoginPage;
