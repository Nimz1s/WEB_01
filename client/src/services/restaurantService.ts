import api from './api';

import type {
  Restaurant,
  RestaurantFilters,
  RestaurantListResponse,
} from '@/types/restaurant';

export const restaurantService = {
  getAll: async (filters: RestaurantFilters = {}) => {
    const response = await api.get<RestaurantListResponse>(
      '/restaurants',
      { params: filters },
    );
    

    return response.data;
  },
  getMyRestaurants: async (): Promise<Restaurant[]> => {
    const response = await api.get<{ data: Restaurant[] }>('/restaurants/my');
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Restaurant>(`/restaurants/${id}`);
    return response.data;
  },

  create: async (data: Partial<Restaurant>) => {
    const response = await api.post<Restaurant>('/restaurants', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Restaurant>) => {
    const response = await api.put<Restaurant>(`/restaurants/${id}`, data);
    return response.data;
  },

  uploadImage: async (id: string, file: File) => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await api.post<{
      message: string;
      imageUrl: string;
      restaurant: Restaurant;
    }>(`/restaurants/${id}/image`, formData);

    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/restaurants/${id}`);
    return response.data;
  },
};