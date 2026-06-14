import { HttpClient } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiMessageResponse,
  CurrentUser,
  LoginRequest,
  LoginResponse,
  OtpRequest,
  OtpVerifyRequest,
} from '../models/auth.model';

const TOKEN_STORAGE_KEY = 'auth_token';
const USER_STORAGE_KEY = 'auth_user';
const AUTH_STORAGE_KEY = 'auth_logged_in';
const ONBOARDING_STORAGE_KEY = 'onboarding_complete';
const SESSION_CREATED_AT_KEY = 'auth_session_created_at';
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = environment.apiUrl;
  private readonly tokenSignal = signal<string | null>(this.readStoredToken());
  private readonly userSignal = signal<CurrentUser | null>(
    this.readStoredUser()
  );
  private readonly onboardingSignal = signal<boolean>(this.readOnboarding());

  readonly isAuthenticated = computed(() => Boolean(this.tokenSignal()));
  readonly currentUser = computed(() => this.userSignal());
  readonly onboardingCompleted = computed(() => this.onboardingSignal());

  constructor(private readonly http: HttpClient) {}

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/auth/login`, payload)
      .pipe(tap((response) => this.persistSession(response)));
  }

  sendOtp(payload: OtpRequest): Observable<ApiMessageResponse> {
    return this.http.post<ApiMessageResponse>(
      `${this.apiUrl}/auth/otp/send`,
      payload
    );
  }

  verifyOtp(payload: OtpVerifyRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/auth/otp/verify`, payload)
      .pipe(tap((response) => this.persistSession(response)));
  }

  me(): Observable<CurrentUser> {
    return this.http.get<CurrentUser>(`${this.apiUrl}/auth/me`).pipe(
      tap((user) => {
        this.userSignal.set(user);
        this.persistUser(user);
      })
    );
  }

  logout(): Observable<ApiMessageResponse> {
    return this.http
      .post<ApiMessageResponse>(`${this.apiUrl}/auth/logout`, {})
      .pipe(tap(() => this.clearSession()));
  }

  setOnboardingCompleted(value: boolean): void {
    this.onboardingSignal.set(value);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, String(value));
    }
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  setTemporarySession(token = 'temp-dev-token'): void {
    this.tokenSignal.set(token);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
      window.localStorage.setItem(AUTH_STORAGE_KEY, 'true');
    }
  }

  clearSession(): void {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    this.clearStoredSessionData();
  }

  private persistSession(response: LoginResponse): void {
    this.tokenSignal.set(response.token);
    this.userSignal.set(response.user);

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
      window.localStorage.setItem(
        USER_STORAGE_KEY,
        JSON.stringify(response.user)
      );
      window.localStorage.setItem(AUTH_STORAGE_KEY, 'true');
      window.localStorage.setItem(
        SESSION_CREATED_AT_KEY,
        Date.now().toString()
      );
    }
  }

  private persistUser(user: CurrentUser): void {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    }
  }

  private readStoredToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      return null;
    }

    const createdAtRaw = window.localStorage.getItem(SESSION_CREATED_AT_KEY);
    const createdAt = Number(createdAtRaw);

    if (!createdAtRaw || Number.isNaN(createdAt)) {
      this.clearStoredSessionData();
      return null;
    }

    if (Date.now() - createdAt > SESSION_MAX_AGE_MS) {
      this.clearStoredSessionData();
      return null;
    }

    return token;
  }

  private readStoredUser(): CurrentUser | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as CurrentUser;
    } catch {
      return null;
    }
  }

  private readOnboarding(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'true';
  }

  private clearStoredSessionData(): void {
    if (typeof window === 'undefined') {
      return;
    }

    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(SESSION_CREATED_AT_KEY);
  }
}
