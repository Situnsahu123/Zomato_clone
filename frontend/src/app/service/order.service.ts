import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface OrderItem {
  menuId?: string;
  name: string;
  price: number;
  quantity: number;
}

export interface OrderAddress {
  street: string;
  city: string;
  pincode: string;
}

export interface Order {
  _id: string;
  userId: string;
  restaurantId: string | { _id: string; name: string; image?: string; address?: string };
  items: OrderItem[];
  totalAmount: number;
  status: 'Pending' | 'Preparing' | 'OnTheWay' | 'Delivered' | 'Cancelled';
  paymentMethod: 'COD' | 'Online';
  address: OrderAddress;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  restaurantId: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: 'COD' | 'Online';
  address: OrderAddress;
}

// Matches: POST /api/order → { success, order }
export interface OrderResponse {
  success: boolean;
  order: Order;
}

// Matches: GET /api/order/my → { success, count, orders }
export interface OrderListResponse {
  success: boolean;
  count: number;
  orders: Order[];
}

// ── Service ───────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly BASE = 'http://localhost:4000/api/order';

  constructor(private http: HttpClient) {}

  /** POST /api/order — place a new order (cart is auto-cleared by backend) */
  createOrder(payload: CreateOrderPayload): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(this.BASE, payload);
  }

  /** GET /api/order/my — logged-in user's order history */
  getMyOrders(): Observable<OrderListResponse> {
    return this.http.get<OrderListResponse>(`${this.BASE}/my`);
  }

  /** GET /api/order/:id — single order detail */
  getOrderById(id: string): Observable<OrderResponse> {
    return this.http.get<OrderResponse>(`${this.BASE}/${id}`);
  }

  /** PUT /api/order/:id/cancel — user cancels a pending order */
  cancelOrder(id: string): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(`${this.BASE}/${id}/cancel`, {});
  }

  /** PUT /api/order/:id/status — admin updates order status */
  updateStatus(
    id: string,
    status: Order['status']
  ): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(`${this.BASE}/${id}/status`, { status });
  }
}