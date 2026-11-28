
import { useNavigate } from 'react-router';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Ви успішно вийшли з акаунта');
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Особистий кабінет
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Вітаємо, {user?.name}!
          </p>
        </div>

        <Button onClick={handleLogout}>
          Вийти
        </Button>
      </div>

      <Card>
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
          Інформація про акаунт
        </h2>

        <div className="space-y-2 text-gray-700 dark:text-gray-300">
          <p>
            <strong>Ім'я:</strong> {user?.name}
          </p>
          <p>
            <strong>Email:</strong> {user?.email}
          </p>
          <p>
            <strong>Роль:</strong> {user?.role}
          </p>
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;
