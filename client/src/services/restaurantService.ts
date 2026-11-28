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

  delete: async (id: string) => {
    const response = await api.delete(`/restaurants/${id}`);
    return response.data;
  },
};