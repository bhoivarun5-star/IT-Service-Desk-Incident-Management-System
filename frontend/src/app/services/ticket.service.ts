import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import {
  CreateTicketPayload,
  MyTicketsResponse,
  TicketItem
} from '../models/ticket.model';

export const EMPTY_TICKETS_RESPONSE: MyTicketsResponse = {
  summary: { total: 0, resolved: 0, inProgress: 0, open: 0 },
  tickets: []
};

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = 'http://localhost:8080/api/tickets';

  getMyTickets(): Observable<MyTicketsResponse> {
    return this.http
      .get<MyTicketsResponse>(`${this.apiBaseUrl}/my`)
      .pipe(catchError(() => of(EMPTY_TICKETS_RESPONSE)));
  }

  createTicket(payload: CreateTicketPayload): Observable<TicketItem> {
    if (payload.attachment) {
      const formData = new FormData();
      formData.append('issueTitle', payload.issueTitle);
      formData.append('category', payload.category);
      formData.append('priority', payload.priority);
      formData.append('description', payload.description);
      formData.append('attachment', payload.attachment);
      return this.http.post<TicketItem>(this.apiBaseUrl, formData);
    }

    return this.http.post<TicketItem>(this.apiBaseUrl, {
      issueTitle: payload.issueTitle,
      category: payload.category,
      priority: payload.priority,
      description: payload.description
    });
  }

  updateTicketStatus(ticketId: number, status: 'Open' | 'In Progress' | 'Resolved'): Observable<TicketItem> {
    return this.http.patch<TicketItem>(`${this.apiBaseUrl}/${ticketId}/status`, { status });
  }
}
