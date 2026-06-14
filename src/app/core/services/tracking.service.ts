import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

interface UpdateMyLocationPayload {
  latitude: number;
  longitude: number;
  speed?: number;
  heading?: number;
  recordedAt?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TrackingService {
  private readonly apiUrl = `${environment.apiUrl}/tracking`;

  constructor(private readonly http: HttpClient) {}

  updateMyLocation(payload: UpdateMyLocationPayload): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/my-location`, payload);
  }
}
