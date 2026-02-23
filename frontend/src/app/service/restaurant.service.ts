import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface Restaurant {
  _id: string;
  name: string;
  image?: string;
  address: string;
  rating: number;
  cuisine: string[];
  isOpen: boolean;
  deliveryTime: number;
  minOrderAmount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface RestaurantFilters {
  search?: string;
  cuisine?: string;
  isOpen?: boolean;
}

// Matches: GET /api/restaurant → { success, count, restaurants }
export interface RestaurantListResponse {
  success: boolean;
  count: number;
  restaurants: Restaurant[];
}

// Matches: GET/POST/PUT /api/restaurant/:id → { success, message?, restaurant }
export interface RestaurantResponse {
  success: boolean;
  message?: string;
  restaurant: Restaurant;
}

// Matches: DELETE /api/restaurant/:id → { success, message }
export interface DeleteResponse {
  success: boolean;
  message: string;
}

// ── Service ───────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  private readonly BASE = 'http://localhost:4000/api/restaurant';

  constructor(private http: HttpClient) {}

  /** GET /api/restaurant — all restaurants (supports search, cuisine, isOpen filters) */
  getRestaurants(filters?: RestaurantFilters): Observable<RestaurantListResponse> {
    let params = new HttpParams();
    if (filters?.search)             params = params.set('search', filters.search);
    if (filters?.cuisine)            params = params.set('cuisine', filters.cuisine);
    if (filters?.isOpen !== undefined) params = params.set('isOpen', String(filters.isOpen));
    return this.http.get<RestaurantListResponse>(this.BASE, { params });
  }

  /** GET /api/restaurant/:id — single restaurant */
  getRestaurantById(id: string): Observable<RestaurantResponse> {
    return this.http.get<RestaurantResponse>(`${this.BASE}/${id}`);
  }

  /** POST /api/restaurant — create restaurant (admin only) */
  createRestaurant(data: Partial<Restaurant>): Observable<RestaurantResponse> {
    return this.http.post<RestaurantResponse>(this.BASE, data);
  }

  /** PUT /api/restaurant/:id — update restaurant (admin only) */
  updateRestaurant(id: string, data: Partial<Restaurant>): Observable<RestaurantResponse> {
    return this.http.put<RestaurantResponse>(`${this.BASE}/${id}`, data);
  }

  /** DELETE /api/restaurant/:id — delete restaurant (admin only) */
  deleteRestaurant(id: string): Observable<DeleteResponse> {
    return this.http.delete<DeleteResponse>(`${this.BASE}/${id}`);
  }
}