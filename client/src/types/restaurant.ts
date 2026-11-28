export interface Restaurant {
  id: string;
  name: string;
  description: string | null;
  address: string;
  phone: string | null;
  imageUrl: string | null;
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantListResponse {
  data: Restaurant[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface RestaurantFilters {
  search?: string;
  city?: string;
  page?: number;
  limit?: number;
}