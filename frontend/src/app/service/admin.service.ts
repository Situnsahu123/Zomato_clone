import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthUser } from './auth.service';
import { Order } from './order.service';

// ── Interfaces ────────────────────────────────────────────────────────────────

// Matches: GET /api/admin/users → { success, count, users }
export interface UsersResponse {
  success: boolean;
  count: number;
  users: AuthUser[];
}

// Matches: GET /api/admin/orders → { success, count, orders }
export interface AdminOrdersResponse {
  success: boolean;
  count: number;
  orders: Order[];
}

// Matches: PUT /api/admin/users/:id/block → { success, message, user }
export interface BlockUserResponse {
  success: boolean;
  message: string;
  user: AuthUser;
}

export interface DashboardStats {
  totalUsers: number;
  totalOrders: number;
  totalRestaurants: number;
  totalRevenue: number;
  recentOrders: Order[];
}

// Matches: GET /api/admin/stats → { success, stats }
export interface StatsResponse {
  success: boolean;
  stats: DashboardStats;
}

// ── Service ───────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly BASE = 'http://localhost:4000/api/admin';

  constructor(private http: HttpClient) {}

  /** GET /api/admin/stats — dashboard overview */
  getDashboardStats(): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${this.BASE}/stats`);
  }

  /** GET /api/admin/users — all users */
  getUsers(): Observable<UsersResponse> {
    return this.http.get<UsersResponse>(`${this.BASE}/users`);
  }

  /** GET /api/admin/orders — all orders */
  getOrders(): Observable<AdminOrdersResponse> {
    return this.http.get<AdminOrdersResponse>(`${this.BASE}/orders`);
  }

  /** PUT /api/admin/users/:id/block — toggle block/unblock */
  toggleBlockUser(userId: string): Observable<BlockUserResponse> {
    return this.http.put<BlockUserResponse>(`${this.BASE}/users/${userId}/block`, {});
  }
}