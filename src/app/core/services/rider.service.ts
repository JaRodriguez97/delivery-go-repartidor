import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  RegisterRiderPayload,
  Rider,
  RiderAvailability,
} from '../models/rider.model';
import {
  Order,
  OrderHistoryFilters,
  PaginatedOrdersResponse,
} from '../models/order.model';
import { EarningsPeriod, EarningsSummary } from '../models/earnings.model';

@Injectable({
  providedIn: 'root',
})
export class RiderService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  register(payload: RegisterRiderPayload): Observable<Rider> {
    const formData = new FormData();

    formData.append('firstName', payload.firstName);
    formData.append('lastName', payload.lastName);
    formData.append('documentId', payload.documentId);
    formData.append('phone', payload.phone);
    formData.append('email', payload.email);
    formData.append('password', payload.password);
    formData.append('vehicleType', payload.vehicleType);
    formData.append('usesBicycle', String(payload.usesBicycle));
    formData.append('brand', payload.brand ?? '');
    formData.append('model', payload.model ?? '');
    formData.append('year', String(payload.year ?? ''));
    formData.append('idFile', payload.idFile);
    formData.append('selfieFile', payload.selfieFile);
    formData.append('selfieWithVehicleFile', payload.selfieWithVehicleFile);
    formData.append('fullVehiclePhotoFile', payload.fullVehiclePhotoFile);
    formData.append('plateOrSerialPhotoFile', payload.plateOrSerialPhotoFile);

    if (payload.licenseFile) {
      formData.append('licenseFile', payload.licenseFile);
    }

    // if (payload.workZone) {
    //   formData.append('workZone', payload.workZone);
    // }

    if (payload.plate) {
      formData.append('plate', payload.plate);
    }

    if (payload.serialNumber) {
      formData.append('serialNumber', payload.serialNumber);
    }

    if (payload.ownershipCardFile) {
      formData.append('ownershipCardFile', payload.ownershipCardFile);
    }

    if (payload.soatFile) {
      formData.append('soatFile', payload.soatFile);
    }

    if (payload.technicalReviewFile) {
      formData.append('technicalReviewFile', payload.technicalReviewFile);
    }

    return this.http.post<Rider>(`${this.apiUrl}/riders/register`, formData);
  }

  getById(riderId: string): Observable<Rider> {
    return this.http.get<Rider>(`${this.apiUrl}/riders/${riderId}`);
  }

  toggleAvailability(
    riderId: string,
    isOnline: boolean
  ): Observable<RiderAvailability> {
    return this.http.patch<RiderAvailability>(
      `${this.apiUrl}/riders/${riderId}/availability`,
      { isOnline }
    );
  }

  toggleMyAvailability(isOnline: boolean): Observable<RiderAvailability> {
    return this.http.patch<RiderAvailability>(
      `${this.apiUrl}/riders/me/availability`,
      { isOnline }
    );
  }

  getEarnings(
    riderId: string,
    period: EarningsPeriod
  ): Observable<EarningsSummary> {
    const params = new HttpParams().set('period', period);
    return this.http.get<EarningsSummary>(
      `${this.apiUrl}/riders/${riderId}/earnings`,
      { params }
    );
  }

  getOrderHistory(
    riderId: string,
    filters: OrderHistoryFilters
  ): Observable<PaginatedOrdersResponse> {
    const params = this.buildOrderFilterParams(filters);
    return this.http.get<PaginatedOrdersResponse>(
      `${this.apiUrl}/riders/${riderId}/orders`,
      { params }
    );
  }

  private buildOrderFilterParams(filters: OrderHistoryFilters): HttpParams {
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

    return params;
  }
}
