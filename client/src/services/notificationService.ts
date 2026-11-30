
import api from './api';
import type { Notification } from '@/types/notification';

export const notificationService = {
  getAll: async (): Promise<Notification[]> => {
    const response = await api.get<Notification[]>('/notifications');
    return response.data;
  },

  markAsRead: async (id: string): Promise<Notification> => {
    const response = await api.patch<Notification>(
      `/notifications/${id}/read`,
    );
    return response.data;
  },
};
