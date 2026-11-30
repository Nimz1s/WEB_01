
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  connectSocket,
  disconnectSocket,
} from '@/services/socket';
import useAuthStore from '@/stores/authStore';
import type { Notification } from '@/types/notification';
import type { MyBooking } from '@/services/bookingService';

const useSocket = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!accessToken) {
      disconnectSocket();
      queryClient.removeQueries({ queryKey: ['notifications'] });
      return;
    }

    const socket = connectSocket(accessToken);

    const handleConnect = () => {
      console.log('Socket.IO: connected', socket.id);
    };

    const handleDisconnect = (reason: string) => {
      console.log('Socket.IO: disconnected', reason);
    };

    const handleConnectError = (error: Error) => {
      console.error('Socket.IO connection error:', error.message);
    };

    const handleNewNotification = (notification: Notification) => {
      queryClient.setQueryData<Notification[]>(
        ['notifications'],
        (oldNotifications = []) => {
          if (oldNotifications.some((item) => item.id === notification.id)) {
            return oldNotifications;
          }

          return [notification, ...oldNotifications];
        },
      );
    };

    const handleBookingUpdated = (updatedBooking: {
        id: string;
        status: MyBooking['status'];
        startsAt: string;
        endsAt: string;
        }) => {
        queryClient.setQueryData<MyBooking[]>(
            ['my-bookings'],
            (oldBookings) => {
            if (!oldBookings) return oldBookings;

            return oldBookings.map((booking) =>
                booking.id === updatedBooking.id
                ? {
                    ...booking,
                    status: updatedBooking.status,
                    startsAt: updatedBooking.startsAt,
                    endsAt: updatedBooking.endsAt,
                    }
                : booking,
            );
            },
        );
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('notification:new', handleNewNotification);
    socket.on('booking:updated', handleBookingUpdated);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('notification:new', handleNewNotification);
      socket.off('booking:updated', handleBookingUpdated);
      disconnectSocket();
    };
  }, [accessToken, queryClient]);
};

export default useSocket;
