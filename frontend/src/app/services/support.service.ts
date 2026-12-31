import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';

export interface SendSupportMessagePayload {
  subject: string;
  message: string;
  attachment?: File | null;
}

export interface SupportMessageItem {
  id: number;
  subject: string;
  message: string;
  attachmentName?: string | null;
  attachmentSize?: number | null;
  createdAt: string;
  confirmation?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SupportService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/support/messages';

  getMyMessages(): Observable<SupportMessageItem[]> {
    return this.http
      .get<SupportMessageItem[]>(`${this.apiUrl}/my`)
      .pipe(catchError(() => of([])));
  }

  sendMessage(payload: SendSupportMessagePayload): Observable<SupportMessageItem> {
    if (payload.attachment) {
      const formData = new FormData();
      formData.append('subject', payload.subject);
      formData.append('message', payload.message);
      formData.append('attachment', payload.attachment);
      return this.http.post<SupportMessageItem>(this.apiUrl, formData);
    }

    return this.http.post<SupportMessageItem>(this.apiUrl, {
      subject: payload.subject,
      message: payload.message
    });
  }
}
