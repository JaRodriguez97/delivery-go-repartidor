export type DeliveryStatus =
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED';

export interface Order {
  id: string;
  code?: string;
  status?: string;
  restaurantName?: string;
  customerName?: string;
  customerAddress?: string;
  estimatedDistanceKm?: number;
  estimatedDurationMinutes?: number;
  amount?: number;
  tipAmount?: number;
  createdAt?: string;
}

export interface PaginatedOrdersResponse {
  data: Order[];
  page: number;
  limit: number;
  total: number;
}

export interface OrderHistoryFilters {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}
