import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, NgClass } from '@angular/common';
import { Router } from '@angular/router';

import { CartService, Cart, CartItem } from '../service/cart.service';
import { OrderService, CreateOrderPayload } from '../service/order.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [NgFor, NgIf, NgClass],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {
  cart: Cart | null = null;
  loading = true;
  error = '';
  clearing = false;
  removingId: string | null = null; // tracks which item row is being removed

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadCart();
  }

  // ── Load ───────────────────────────────────────────────────────────────────

  loadCart() {
    this.loading = true;
    this.error = '';

    // GET /api/cart → { success, cart }
    this.cartService.getCart().subscribe({
      next: (res) => {
        this.cart = res.cart;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Could not load cart.';
        this.loading = false;
      }
    });
  }

  // ── Quantity controls ──────────────────────────────────────────────────────

  increaseQty(item: CartItem) {
    // PUT /api/cart/:menuId → { success, cart }
    this.cartService.updateQuantity(item.menuId, item.quantity + 1).subscribe({
      next: (res) => (this.cart = res.cart),
      error: (err) => alert(err?.error?.message || 'Could not update quantity.')
    });
  }

  decreaseQty(item: CartItem) {
    if (item.quantity <= 1) {
      this.removeItem(item);
      return;
    }
    // PUT /api/cart/:menuId → { success, cart }
    this.cartService.updateQuantity(item.menuId, item.quantity - 1).subscribe({
      next: (res) => (this.cart = res.cart),
      error: (err) => alert(err?.error?.message || 'Could not update quantity.')
    });
  }

  // ── Remove single item ─────────────────────────────────────────────────────

  removeItem(item: CartItem) {
    this.removingId = item.menuId;

    // DELETE /api/cart/:menuId → { success, cart }
    this.cartService.removeItem(item.menuId).subscribe({
      next: (res) => {
        this.cart = res.cart;
        this.removingId = null;
      },
      error: (err) => {
        this.removingId = null;
        alert(err?.error?.message || 'Could not remove item.');
      }
    });
  }

  // ── Clear cart ─────────────────────────────────────────────────────────────

  clearCart() {
    if (!confirm('Clear your entire cart?')) return;
    this.clearing = true;

    // DELETE /api/cart/clear → { success, message }
    this.cartService.clearCart().subscribe({
      next: () => {
        this.cart = null;
        this.clearing = false;
      },
      error: (err) => {
        this.clearing = false;
        alert(err?.error?.message || 'Could not clear cart.');
      }
    });
  }

  // ── Checkout ───────────────────────────────────────────────────────────────

  checkout() {
    this.router.navigate(['/checkout']);
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  get hasItems(): boolean {
    return !!(this.cart?.items?.length);
  }

  get itemCount(): number {
    return this.cart?.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;
  }

  isRemoving(item: CartItem): boolean {
    return this.removingId === item.menuId;
  }

  trackByItem(_: number, item: CartItem): string {
    return item.menuId;
  }
}