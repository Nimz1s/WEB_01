
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { notificationService } from '@/services/notificationService';
import useAuthStore from '@/stores/authStore';
import type { Notification } from '@/types/notification';

const NOTIFICATIONS_KEY = ['notifications'];

const useNotifications = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const queryClient = useQueryClient();

  const {
    data: notifications = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: notificationService.getAll,
    enabled: !!accessToken,
  });

  const markAsReadMutation = useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: (updatedNotification) => {
      queryClient.setQueryData<Notification[]>(
        NOTIFICATIONS_KEY,
        (oldNotifications = []) =>
          oldNotifications.map((notification) =>
            notification.id === updatedNotification.id
              ? updatedNotification
              : notification,
          ),
      );
    },
  });

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  return {
    notifications,
    unreadCount,
    isLoading,
    isError,
    markAsRead: markAsReadMutation.mutate,
    isMarkingAsRead: markAsReadMutation.isPending,
  };
};

export default useNotifications;
