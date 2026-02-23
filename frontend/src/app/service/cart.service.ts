import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface CartItem {
  menuId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Cart {
  _id: string;
  userId: string;
  items: CartItem[];
  totalPrice: number;
  createdAt?: string;
  updatedAt?: string;
}

// Matches: POST/GET /api/cart → { success, cart }
export interface CartResponse {
  success: boolean;
  cart: Cart;
}

// Matches: DELETE /api/cart/clear → { success, message }
export interface ClearCartResponse {
  success: boolean;
  message: string;
}

// ── Service ───────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly BASE = 'http://localhost:4000/api/cart';

  constructor(private http: HttpClient) {}

  /** POST /api/cart — add item (send only menuId + quantity) */
  addToCart(payload: { menuId: string; quantity: number }): Observable<CartResponse> {
    return this.http.post<CartResponse>(this.BASE, payload);
  }

  /** GET /api/cart — get current user's cart */
  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(this.BASE);
  }

  /** PUT /api/cart/:menuId — update quantity of a specific item */
  updateQuantity(menuId: string, quantity: number): Observable<CartResponse> {
    return this.http.put<CartResponse>(`${this.BASE}/${menuId}`, { quantity });
  }

  /** DELETE /api/cart/:menuId — remove a single item */
  removeItem(menuId: string): Observable<CartResponse> {
    return this.http.delete<CartResponse>(`${this.BASE}/${menuId}`);
  }

  /** DELETE /api/cart/clear — wipe the entire cart */
  clearCart(): Observable<ClearCartResponse> {
    return this.http.delete<ClearCartResponse>(`${this.BASE}/clear`);
  }
}