
import { Outlet, useLocation } from 'react-router';
import { motion } from 'motion/react';
import Header from './Header';
import Footer from './Footer';
import useSocket from '@/hooks/useSocket';

const Layout = () => {
  useSocket();
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
