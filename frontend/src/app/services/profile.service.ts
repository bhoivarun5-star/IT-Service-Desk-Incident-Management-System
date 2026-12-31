import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProfileData {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  department: string;
  role: string;
  employeeId: string;
  designation: string;
  location: string;
  bio: string;
  avatarUrl?: string | null;
  notifyEmail: boolean;
  notifyTicketUpdates: boolean;
  notifySms: boolean;
  createdAt: string;
}

export interface UpdateProfilePayload {
  fullName: string;
  mobileNumber: string;
  department: string;
  employeeId: string;
  designation: string;
  location: string;
  bio: string;
  avatarUrl?: string | null;
  notifyEmail?: boolean;
  notifyTicketUpdates?: boolean;
  notifySms?: boolean;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = 'http://localhost:8080/api/profile';

  getProfile(): Observable<ProfileData> {
    return this.http.get<ProfileData>(this.apiBaseUrl);
  }

  updateProfile(payload: UpdateProfilePayload): Observable<ProfileData> {
    return this.http.put<ProfileData>(this.apiBaseUrl, payload);
  }

  changePassword(payload: ChangePasswordPayload): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiBaseUrl}/change-password`, payload);
  }
}
