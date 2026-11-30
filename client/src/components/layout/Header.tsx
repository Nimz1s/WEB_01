
import { Link, NavLink } from 'react-router';
import { useTheme } from '@/hooks/useTheme';
import Button from '@/components/common/Button';
import NotificationBell from '@/components/common/NotificationBell';
import useAuthStore from '@/stores/authStore';

const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const user = useAuthStore((state) => state.user);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `transition-colors hover:text-primary-600 ${
      isActive
        ? 'font-semibold text-primary-600'
        : 'text-gray-700 dark:text-gray-300'
    }`;

  return (
    <header className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="text-2xl font-bold text-primary-600">
          TableBook
        </Link>

        <nav className="flex flex-wrap items-center gap-6">
          <NavLink to="/" className={navLinkClass}>
            Головна
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            Про нас
          </NavLink>

          {user?.role === 'CUSTOMER' && (
            <>
              <NavLink to="/booking" className={navLinkClass}>
                Забронювати столик
              </NavLink>

              <NavLink to="/my-bookings" className={navLinkClass}>
                Мої бронювання
              </NavLink>
            </>
          )}

          {user?.role === 'RESTAURANT_ADMIN' && (
            <>
              <NavLink to="/restaurants" className={navLinkClass}>
                Ресторани
              </NavLink>

              <NavLink to="/restaurant-bookings" className={navLinkClass}>
                Бронювання ресторану
              </NavLink>
            </>
          )}

          {user && (
            <NavLink to="/dashboard" className={navLinkClass}>
              Профіль
            </NavLink>
          )}

          {user && <NotificationBell />}

          {!user && (
            <Link
              to="/login"
              className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
            >
              Увійти
            </Link>
          )}

          <Button variant="outline" size="sm" onClick={toggleTheme}>
            {theme === 'light' ? '🌙 Темна тема' : '☀️ Світла тема'}
          </Button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
