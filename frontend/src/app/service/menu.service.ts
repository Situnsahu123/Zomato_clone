import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface MenuFilters {
  category?: 'Pizza' | 'Burger' | 'Drinks' | 'Dessert' | 'Indian' | 'Chinese' | 'Other';
  isVeg?: boolean;
  search?: string;
}

// Matches: { success, count, items }
export interface MenuListResponse {
  success: boolean;
  count: number;
  items: Menu[];
}

// Matches: { success, item }
export interface MenuItemResponse {
  success: boolean;
  item: Menu;
}

export interface Menu {
  _id: string;
  restaurantId: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  category: string;
  isVeg: boolean;
  isAvailable: boolean;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private readonly BASE = 'http://localhost:4000/api/menu';

  constructor(private http: HttpClient) {}

  /** GET /api/menu — all items, supports optional filters */
  getAllMenus(filters?: MenuFilters): Observable<MenuListResponse> {
    let params = new HttpParams();
    if (filters?.category) params = params.set('category', filters.category);
    if (filters?.isVeg !== undefined) params = params.set('isVeg', String(filters.isVeg));
    if (filters?.search) params = params.set('search', filters.search);
    return this.http.get<MenuListResponse>(this.BASE, { params });
  }

  /** GET /api/menu/restaurant/:id — items for a specific restaurant */
  getMenuByRestaurantId(restaurantId: string): Observable<MenuListResponse> {
    return this.http.get<MenuListResponse>(`${this.BASE}/restaurant/${restaurantId}`);
  }

  /** POST /api/menu — add a menu item (admin only) */
  addItem(payload: Partial<Menu>): Observable<MenuItemResponse> {
    return this.http.post<MenuItemResponse>(this.BASE, payload);
  }

  /** PUT /api/menu/:id — update a menu item (admin only) */
  updateItem(id: string, payload: Partial<Menu>): Observable<MenuItemResponse> {
    return this.http.put<MenuItemResponse>(`${this.BASE}/${id}`, payload);
  }

  /** DELETE /api/menu/:id — delete a menu item (admin only) */
  deleteItem(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.BASE}/${id}`);
  }
}