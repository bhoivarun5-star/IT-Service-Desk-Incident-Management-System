import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, tap } from 'rxjs';
import {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RegistrationOptions
} from '../models/auth.model';

export const DEFAULT_REGISTRATION_OPTIONS: RegistrationOptions = {
  departments: [
    'IT Support',
    'Infrastructure & Network',
    'Engineering',
    'Cybersecurity',
    'Human Resources',
    'Finance',
    'Operations'
  ],
  roles: [
    { value: 'END_USER', label: 'End User / Employee' },
    { value: 'IT_SUPPORT_AGENT', label: 'IT Support Agent' },
    { value: 'NETWORK_ENGINEER', label: 'Network Engineer' },
    { value: 'INCIDENT_MANAGER', label: 'Incident Manager' },
    { value: 'SYSTEM_ADMIN', label: 'System Administrator' }
  ]
};

const TOKEN_STORAGE_KEY = 'it_service_desk_token';
const USER_STORAGE_KEY = 'it_service_desk_user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiBaseUrl = 'http://localhost:8080/api/auth';

  private readonly tokenSignal = signal<string | null>(this.readStoredToken());
  private readonly userSignal = signal<AuthUser | null>(this.readStoredUser());

  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this.tokenSignal() && this.userSignal()));

  getToken(): string | null {
    return this.tokenSignal();
  }

  getRegistrationOptions(): Observable<RegistrationOptions> {
    return this.http
      .get<RegistrationOptions>(`${this.apiBaseUrl}/options`)
      .pipe(catchError(() => of(DEFAULT_REGISTRATION_OPTIONS)));
  }

  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiBaseUrl}/register`, payload);
  }

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiBaseUrl}/login`, payload).pipe(
      tap((response) => {
        if (response.token) {
          this.setSession(response.token, {
            id: response.id,
            fullName: response.fullName,
            email: response.email,
            department: response.department,
            role: response.role
          });
        }
      })
    );
  }

  verifySession(): Observable<boolean> {
    const token = this.tokenSignal();
    if (!token) {
      this.clearSession();
      return of(false);
    }

    return this.http.get<LoginResponse>(`${this.apiBaseUrl}/me`).pipe(
      tap((user) => {
        this.setSession(token, {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          department: user.department,
          role: user.role
        });
      }),
      map(() => true),
      catchError(() => {
        this.clearSession();
        return of(false);
      })
    );
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  updateCurrentUser(updated: Partial<AuthUser>): void {
    const existing = this.userSignal();
    const token = this.tokenSignal();
    if (!existing || !token) {
      return;
    }
    this.setSession(token, { ...existing, ...updated });
  }

  private setSession(token: string, user: AuthUser): void {
    this.tokenSignal.set(token);
    this.userSignal.set(user);
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }

  private clearSession(): void {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
  }

  private readStoredToken(): string | null {
    return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(TOKEN_STORAGE_KEY) : null;
  }

  private readStoredUser(): AuthUser | null {
    if (typeof sessionStorage === 'undefined') {
      return null;
    }
    const raw = sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }
}
