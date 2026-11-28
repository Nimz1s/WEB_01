import { Link, NavLink } from 'react-router';
import { useTheme } from '@/hooks/useTheme';
import Button from '@/components/common/Button';

const Header = () => {
  const { theme, toggleTheme } = useTheme();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `transition-colors hover:text-primary-600 ${
      isActive ? 'font-semibold text-primary-600' : 'text-gray-700 dark:text-gray-300'
    }`;

  return (
    <header className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-2xl font-bold text-primary-600">
          TableBook
        </Link>

        <nav className="flex items-center gap-6">
          <NavLink to="/" className={navLinkClass}>
            Головна
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            Про нас
          </NavLink>

          <Button variant="outline" size="sm" onClick={toggleTheme}>
            {theme === 'light' ? '🌙 Темна тема' : '☀️ Світла тема'}
          </Button>
        </nav>
      </div>
    </header>
  );
};

export default Header;