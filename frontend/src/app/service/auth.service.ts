import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isBlocked: boolean;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

// Matches: POST /api/user/signup → { success, message, user }
export interface SignupResponse {
  success: boolean;
  message: string;
  user: AuthUser;
}

// Matches: POST /api/user/login → { success, message, token, user }
export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: AuthUser;
}

// Matches: GET /api/user/profile → { success, user }
export interface ProfileResponse {
  success: boolean;
  user: AuthUser;
}

// ── Service ───────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly BASE = 'http://localhost:4000/api/user';

  constructor(private http: HttpClient) {}

  /** POST /api/user/signup */
  signup(data: SignupPayload): Observable<SignupResponse> {
    return this.http.post<SignupResponse>(`${this.BASE}/signup`, data);
  }

  /** POST /api/user/login */
  login(data: LoginPayload): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.BASE}/login`, data);
  }

  /** GET /api/user/profile  (requires auth token) */
  getProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.BASE}/profile`);
  }

  /** PUT /api/user/profile  (requires auth token) */
  updateProfile(data: Partial<Pick<AuthUser, 'name' | 'phone'>>): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(`${this.BASE}/profile`, data);
  }

  // ── Token helpers ──────────────────────────────────────────────────────────

  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.clear();
  }
}