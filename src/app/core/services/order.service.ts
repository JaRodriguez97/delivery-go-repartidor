import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  DeliveryStatus,
  Order,
  OrderHistoryFilters,
  PaginatedOrdersResponse,
} from '../models/order.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  getOrders(
    filters: OrderHistoryFilters = {}
  ): Observable<PaginatedOrdersResponse> {
    let params = new HttpParams();

    if (filters.status) {
      params = params.set('status', filters.status);
    }

    if (filters.dateFrom) {
      params = params.set('dateFrom', filters.dateFrom);
    }

    if (filters.dateTo) {
      params = params.set('dateTo', filters.dateTo);
    }

    if (typeof filters.page === 'number') {
      params = params.set('page', String(filters.page));
    }

    if (typeof filters.limit === 'number') {
      params = params.set('limit', String(filters.limit));
    }

    return this.http.get<PaginatedOrdersResponse>(`${this.apiUrl}/orders`, {
      params,
    });
  }

  getById(orderId: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/orders/${orderId}`);
  }

  getAvailableOrders(): Observable<PaginatedOrdersResponse> {
    return this.http.get<PaginatedOrdersResponse>(
      `${this.apiUrl}/orders/available`
    );
  }

  acceptAssignment(orderId: string): Observable<Order> {
    return this.http.patch<Order>(
      `${this.apiUrl}/orders/${orderId}/assignment/accept`,
      {}
    );
  }

  rejectAssignment(orderId: string): Observable<Order> {
    return this.http.patch<Order>(
      `${this.apiUrl}/orders/${orderId}/assignment/reject`,
      {}
    );
  }

  updateDeliveryStatus(
    orderId: string,
    status: DeliveryStatus
  ): Observable<Order> {
    return this.http.patch<Order>(
      `${this.apiUrl}/orders/${orderId}/delivery-status`,
      {
        status,
      }
    );
  }
}
