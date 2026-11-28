const Footer = () => {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-6 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          © {new Date().getFullYear()} TableBook. Усі права захищені.
        </p>

        <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
          Система онлайн-бронювання столиків у ресторанах
        </p>
      </div>
    </footer>
  );
};

export default Footer;