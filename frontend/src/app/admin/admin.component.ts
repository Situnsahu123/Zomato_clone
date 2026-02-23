import { Component, OnInit } from '@angular/core';
import { NgIf, NgFor, NgClass, DatePipe, CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { AdminService, DashboardStats } from '../service/admin.service';
import { AuthUser } from '../service/auth.service';
import { Order } from '../service/order.service';

type AdminTab = 'dashboard' | 'orders' | 'users';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe,CommonModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  activeTab: AdminTab = 'dashboard';
  loading = true;
  error = '';

  stats: DashboardStats | null = null;
  allOrders: Order[] = [];
  allUsers: AuthUser[] = [];

  togglingUserId: string | null = null;
  updatingOrderId: string | null = null;

  readonly orderStatuses = ['Pending', 'Preparing', 'OnTheWay', 'Delivered', 'Cancelled'];

  constructor(private adminService: AdminService, private router: Router) {}

  ngOnInit() {
    this.loadDashboard();
  }

  // ── Tab switching ──────────────────────────────────────────────────────────

  setTab(tab: AdminTab) {
    this.activeTab = tab;
    if (tab === 'dashboard' && !this.stats)   this.loadDashboard();
    if (tab === 'orders'    && !this.allOrders.length) this.loadOrders();
    if (tab === 'users'     && !this.allUsers.length)  this.loadUsers();
  }

  // ── Data loaders ───────────────────────────────────────────────────────────

  loadDashboard() {
    this.loading = true;
    // GET /api/admin/stats → { success, stats }
    this.adminService.getDashboardStats().subscribe({
      next: (res) => { this.stats = res.stats; this.loading = false; },
      error: (err) => { this.error = err?.error?.message || 'Failed to load stats.'; this.loading = false; }
    });
  }

  loadOrders() {
    this.loading = true;
    // GET /api/admin/orders → { success, count, orders }
    this.adminService.getOrders().subscribe({
      next: (res) => { this.allOrders = res.orders; this.loading = false; },
      error: (err) => { this.error = err?.error?.message || 'Failed to load orders.'; this.loading = false; }
    });
  }

  loadUsers() {
    this.loading = true;
    // GET /api/admin/users → { success, count, users }
    this.adminService.getUsers().subscribe({
      next: (res) => { this.allUsers = res.users; this.loading = false; },
      error: (err) => { this.error = err?.error?.message || 'Failed to load users.'; this.loading = false; }
    });
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  toggleBlock(user: AuthUser) {
    this.togglingUserId = user._id;
    // PUT /api/admin/users/:id/block → { success, message, user }
    this.adminService.toggleBlockUser(user._id).subscribe({
      next: (res) => {
        const idx = this.allUsers.findIndex(u => u._id === user._id);
        if (idx > -1) this.allUsers[idx] = res.user;
        this.togglingUserId = null;
      },
      error: () => { this.togglingUserId = null; }
    });
  }

  updateOrderStatus(order: Order, status: string) {
    this.updatingOrderId = order._id;
    // We use the OrderService here (admin route PUT /api/order/:id/status)
    // Import inline to avoid circular imports
    import('../service/order.service').then(({ OrderService }) => {
      // Already injected via constructor pattern — use adminService's http indirectly
      // We'll just use fetch as a quick admin action
      const token = localStorage.getItem('token');
      fetch(`http://localhost:4000/api/order/${order._id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status })
      })
      .then(r => r.json())
      .then(res => {
        const idx = this.allOrders.findIndex(o => o._id === order._id);
        if (idx > -1) this.allOrders[idx] = { ...this.allOrders[idx], status: status as any };
        this.updatingOrderId = null;
      })
      .catch(() => { this.updatingOrderId = null; });
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  getOrderRestaurant(order: Order): string {
    if (typeof order.restaurantId === 'object') return order.restaurantId.name;
    return 'Restaurant';
  }

  getUserName(order: Order): string {
    return (order as any).userId?.name || 'User';
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  trackById(_: number, item: any): string { return item._id; }
}