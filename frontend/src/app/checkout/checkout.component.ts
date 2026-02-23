import { Component, OnInit } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { CartService, Cart } from '../service/cart.service';
import { OrderService, CreateOrderPayload } from '../service/order.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {
  cart: Cart | null = null;
  loading = true;
  placing = false;
  error = '';

  paymentMethod: 'COD' | 'Online' = 'COD';

  address = {
    street: '',
    city: '',
    pincode: ''
  };

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit() {
    // GET /api/cart → { success, cart }
    this.cartService.getCart().subscribe({
      next: (res) => {
        this.cart = res.cart;
        if (!res.cart?.items?.length) {
          this.router.navigate(['/cart']); // nothing to checkout
        }
        this.loading = false;
      },
      error: () => {
        this.router.navigate(['/cart']);
      }
    });
  }

  get isFormValid(): boolean {
    return !!(this.address.street.trim() && this.address.city.trim() && this.address.pincode.trim());
  }

  placeOrder() {
    if (!this.cart || !this.isFormValid) return;

    // Derive restaurantId from first cart item if not already on cart
    // Cart items don't carry restaurantId, so we grab it from the stored cart
    // For simplicity the user should be ordering from one restaurant at a time
    const restaurantId = (this.cart as any).restaurantId || '';

    const payload: CreateOrderPayload = {
      restaurantId,
      items: this.cart.items.map(i => ({
        menuId: i.menuId,
        name: i.name,
        price: i.price,
        quantity: i.quantity
      })),
      totalAmount: this.cart.totalPrice,
      paymentMethod: this.paymentMethod,
      address: this.address
    };

    this.placing = true;
    this.error = '';

    // POST /api/order → { success, order }  (backend also clears cart)
    this.orderService.createOrder(payload).subscribe({
      next: () => {
        this.router.navigate(['/orders']);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Could not place order. Please try again.';
        this.placing = false;
      }
    });
  }
}