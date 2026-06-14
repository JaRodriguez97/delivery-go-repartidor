import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  EarningsPeriod,
  EarningsSummary,
  EarningsTransactionsResponse,
} from '../models/earnings.model';

@Injectable({
  providedIn: 'root',
})
export class EarningsService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  getSummary(
    riderId: string,
    period: EarningsPeriod
  ): Observable<EarningsSummary> {
    const params = new HttpParams().set('period', period);
    return this.http.get<EarningsSummary>(
      `${this.apiUrl}/riders/${riderId}/earnings`,
      { params }
    );
  }

  getTransactions(
    riderId: string,
    period: EarningsPeriod,
    page = 1,
    limit = 10
  ): Observable<EarningsTransactionsResponse> {
    const params = new HttpParams()
      .set('period', period)
      .set('page', String(page))
      .set('limit', String(limit));

    return this.http.get<EarningsTransactionsResponse>(
      `${this.apiUrl}/riders/${riderId}/earnings/transactions`,
      { params }
    );
  }
}
