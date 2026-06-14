export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface DeliveryRoute {
  distanceKm: number;
  estimatedDurationMinutes: number;
}

export interface ActiveDelivery {
  orderId: string;
  riderId: string;
  status: string;
  riderLocation?: Coordinates;
  route?: DeliveryRoute;
}

export interface OrderTracking {
  orderId: string;
  status: string;
  riderLocation?: Coordinates;
  customerLocation?: Coordinates;
  updatedAt?: string;
}
