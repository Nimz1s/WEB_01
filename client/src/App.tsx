
import { BrowserRouter, Route, Routes } from 'react-router';

import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/common/ProtectedRoute';

import HomePage from '@/pages/HomePage';
import AboutPage from '@/pages/AboutPage';
import NotFoundPage from '@/pages/NotFoundPage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import RestaurantsPage from '@/pages/restaurants/RestaurantsPage';
import RestaurantFormPage from '@/pages/restaurants/RestaurantFormPage';
import RestaurantEditPage from '@/pages/restaurants/RestaurantEditPage';
import BookingPage from '@/pages/booking/BookingPage';
import RoleRoute from '@/components/common/RoleRoute';
import RestaurantBookingsPage from '@/pages/restaurant-bookings/RestaurantBookingsPage';
import MyBookingsPage from '@/pages/my-bookings/MyBookingsPage';
import RestaurantTablesPage from '@/pages/restaurants/RestaurantTablesPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route element={<RoleRoute allowedRoles={['CUSTOMER']} />}> <Route path="/my-bookings" element={<MyBookingsPage />} /> </Route>
            <Route path="/restaurants" element={<RestaurantsPage />} />
            <Route path="/restaurants/new" element={<RestaurantFormPage />} />
            <Route path="/restaurants/:id/edit" element={<RestaurantEditPage />} />
            <Route element={<RoleRoute allowedRoles={['RESTAURANT_ADMIN', 'SYSTEM_ADMIN']} />}>
            <Route path="/restaurants/:id/tables" element={<RestaurantTablesPage />} />
            <Route path="/restaurant-bookings" element={<RestaurantBookingsPage />} /> </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;


