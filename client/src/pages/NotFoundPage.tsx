import { Link } from 'react-router';
import Button from '@/components/common/Button';

const NotFoundPage = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="text-8xl font-bold text-primary-600">404</h1>

      <h2 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-white">
        Сторінку не знайдено
      </h2>

      <p className="mt-2 text-gray-600 dark:text-gray-300">
        На жаль, сторінка, яку ви шукаєте, не існує.
      </p>

      <Link to="/" className="mt-6">
        <Button>Повернутися на головну</Button>
      </Link>
    </div>
  );
};

export default NotFoundPage;