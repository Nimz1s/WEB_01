import Card from '@/components/common/Card';

const AboutPage = () => {
  return (
    <div className="space-y-8">
      <section className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          Про TableBook
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-300">
          TableBook — це сучасна система онлайн-бронювання столиків у ресторанах.
        </p>
      </section>

      <Card>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Наша мета
        </h2>

        <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-300">
          Ми прагнемо зробити процес пошуку ресторанів і бронювання столиків
          максимально простим, швидким та зручним. Наша платформа допомагає
          користувачам знаходити заклади, планувати відвідування та керувати
          своїми бронюваннями.
        </p>
      </Card>

      <Card>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Можливості системи
        </h2>

        <ul className="mt-4 list-inside list-disc space-y-2 text-gray-600 dark:text-gray-300">
          <li>Перегляд доступних ресторанів.</li>
          <li>Онлайн-бронювання столиків.</li>
          <li>Керування бронюваннями.</li>
          <li>Зручний інтерфейс для користувачів.</li>
        </ul>
      </Card>
    </div>
  );
};

export default AboutPage;