import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, NgClass, DatePipe } from '@angular/common';
import { Router } from '@angular/router';

import { OrderService, Order } from '../service/order.service';

@Component({
  selector: 'app-order',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, DatePipe],
  templateUrl: './order.component.html',
  styleUrl: './order.component.css'
})
export class OrderComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  error = '';
  cancellingId: string | null = null;
  expandedId: string | null = null;

  constructor(private orderService: OrderService, private router: Router) {}

  ngOnInit() {
    this.loadOrders();
  }

  // ── Data ───────────────────────────────────────────────────────────────────

  loadOrders() {
    this.loading = true;
    this.error = '';

    // GET /api/order/my → { success, count, orders }
    this.orderService.getMyOrders().subscribe({
      next: (res) => {
        this.orders = res.orders;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load orders.';
        this.loading = false;
      }
    });
  }

  // ── Cancel ─────────────────────────────────────────────────────────────────

  cancelOrder(order: Order) {
    if (!confirm('Cancel this order?')) return;
    this.cancellingId = order._id;

    // PUT /api/order/:id/cancel
    this.orderService.cancelOrder(order._id).subscribe({
      next: (res) => {
        const idx = this.orders.findIndex(o => o._id === order._id);
        if (idx > -1) this.orders[idx] = res.order;
        this.cancellingId = null;
      },
      error: (err) => {
        alert(err?.error?.message || 'Could not cancel order.');
        this.cancellingId = null;
      }
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  toggleExpand(id: string) {
    this.expandedId = this.expandedId === id ? null : id;
  }

  isExpanded(id: string): boolean {
    return this.expandedId === id;
  }

  isCancelling(id: string): boolean {
    return this.cancellingId === id;
  }

  getRestaurantName(order: Order): string {
    if (typeof order.restaurantId === 'object') return order.restaurantId.name;
    return 'Restaurant';
  }

  trackByOrder(_: number, o: Order): string { return o._id; }

  // Status step index for the progress tracker (0–4)
  getStatusStep(status: string): number {
    const steps = ['Pending', 'Preparing', 'OnTheWay', 'Delivered'];
    return steps.indexOf(status);
  }
}