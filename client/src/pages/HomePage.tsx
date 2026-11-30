import { Link } from 'react-router';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import useAuthStore from '@/stores/authStore';

const HomePage = () => {
  const user = useAuthStore((state) => state.user);
  const bookingPath = user ? '/booking' : '/register';

  return (
    <div className="space-y-12">
      <section className="py-16 text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white md:text-5xl">
          Ласкаво просимо до <span className="text-primary-600">TableBook</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-300">
          Знаходьте улюблені ресторани та бронюйте столики онлайн швидко й зручно.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to={bookingPath}>
            <Button size="lg">Забронювати столик</Button>
          </Link>

          <Link to="/about">
            <Button size="lg" variant="outline">Дізнатися більше</Button>
          </Link>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <Card>
          <div className="text-3xl">🍽️</div>
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
            Різноманіття ресторанів
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Обирайте заклади відповідно до своїх смаків та побажань.
          </p>
        </Card>

        <Card>
          <div className="text-3xl">📅</div>
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
            Зручне бронювання
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Бронюйте столики онлайн на зручний для вас час.
          </p>
        </Card>

        <Card>
          <div className="text-3xl">⚡</div>
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
            Швидко та просто
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Економте час завдяки простому та зрозумілому інтерфейсу.
          </p>
        </Card>
      </section>
    </div>
  );
};

export default HomePage;
