
import api from './api';

export interface Table {
  id: string;
  restaurantId: string;
  number: number;
  sortOrder: number;
  capacity: number;
  isActive: boolean;
}

export interface CreateTableData {
  restaurantId: string;
  number: number;
  capacity: number;
  isActive: boolean;
}

export interface UpdateTableData {
  number?: number;
  capacity?: number;
  isActive?: boolean;
}

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface CreateBookingData {
  tableId: string;
  startsAt: string;
  endsAt: string;
  guests: number;
}

export interface Booking {
  id: string;
  userId: string;
  tableId: string;
  startsAt: string;
  endsAt: string;
  guests: number;
  status: BookingStatus;
}

export interface MyBooking extends Booking {
  table: Table & {
    restaurant: {
      id: string;
      name: string;
      address: string;
    };
  };
}

export interface RestaurantBooking extends Booking {
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  table: Table;
}

export const bookingService = {
  getTables: async (): Promise<Table[]> => {
    const response = await api.get<Table[]>('/tables');
    return response.data;
  },

  createTable: async (data: CreateTableData): Promise<Table> => {
    const response = await api.post<Table>('/tables', data);
    return response.data;
  },

  updateTable: async (
  tableId: string,
  data: UpdateTableData,
): Promise<Table> => {
  const response = await api.put<Table>(`/tables/${tableId}`, data);
  return response.data;
},

deleteTable: async (tableId: string) => {
  const response = await api.delete(`/tables/${tableId}`);
  return response.data;
},

  reorderTables: async (
  restaurantId: string,
  tableIds: string[],
) => {
  const response = await api.patch('/tables/reorder', {
    restaurantId,
    tableIds,
  });
  return response.data;
},

  create: async (data: CreateBookingData) => {
    const response = await api.post('/bookings', data);
    return response.data;
  },

  getMyBookings: async (): Promise<MyBooking[]> => {
    const response = await api.get<MyBooking[]>('/bookings/my');
    return response.data;
  },

  getRestaurantBookings: async (
    restaurantId: string,
  ): Promise<RestaurantBooking[]> => {
    const response = await api.get<RestaurantBooking[]>(
      `/bookings/restaurant/${restaurantId}`,
    );
    return response.data;
  },

  updateStatus: async (
    bookingId: string,
    status: BookingStatus,
  ) => {
    const response = await api.patch(
      `/bookings/${bookingId}/status`,
      { status },
    );
    return response.data;
  },

  cancel: async (bookingId: string) => {
    return (
      await api.patch(`/bookings/${bookingId}/cancel`)
    ).data;
  },
};
