import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CreateSupportTicketPayload {
  subject: string;
  description: string;
  category?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  status: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class SupportService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  createTicket(payload: CreateSupportTicketPayload): Observable<SupportTicket> {
    return this.http.post<SupportTicket>(`${this.apiUrl}/support`, payload);
  }

  getTicket(ticketId: string): Observable<SupportTicket> {
    return this.http.get<SupportTicket>(`${this.apiUrl}/support/${ticketId}`);
  }
}
