import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { forkJoin } from 'rxjs';

import { RestaurantService, Restaurant } from '../service/restaurant.service';
import { MenuService, Menu } from '../service/menu.service';
import { CartService } from '../service/cart.service';

@Component({
  selector: 'app-restaurant-details',
  standalone: true,
  imports: [NgIf, NgFor],
  templateUrl: './restaurent-deatils.component.html',
  styleUrl: 'restaurent-deatils.component.css'
})
export class RestaurantDetailsComponent implements OnInit {
  restaurant: Restaurant | null = null;
  menus: Menu[] = [];
  filteredMenus: Menu[] = [];
  loading = true;
  error = '';

  activeCategory = 'All';
  addedItems = new Set<string>();

  get categories(): string[] {
    const cats = this.menus.map(m => m.category).filter(Boolean);
    return ['All', ...new Set(cats)];
  }

  get vegCount(): number   { return this.menus.filter(m => m.isVeg).length; }
  get nonVegCount(): number { return this.menus.filter(m => !m.isVeg).length; }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private restaurantService: RestaurantService,
    private menuService: MenuService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.router.navigate(['/restaurant']); return; }
    this.loadData(id);
  }

  // ── Data ───────────────────────────────────────────────────────────────────

  loadData(id: string) {
    this.loading = true;
    this.error = '';

    // Parallel fetch: GET /api/restaurant/:id + GET /api/menu/restaurant/:id
    forkJoin({
      restaurant: this.restaurantService.getRestaurantById(id),
      menu:       this.menuService.getMenuByRestaurantId(id)
    }).subscribe({
      next: ({ restaurant, menu }) => {
        // GET /api/restaurant/:id → { success, restaurant }
        this.restaurant = restaurant.restaurant;
        // GET /api/menu/restaurant/:id → { success, count, items }
        this.menus = menu.items;
        this.filteredMenus = menu.items;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load restaurant details.';
        this.loading = false;
      }
    });
  }

  // ── Menu filtering ─────────────────────────────────────────────────────────

  setCategory(cat: string) {
    this.activeCategory = cat;
    this.filteredMenus = cat === 'All'
      ? [...this.menus]
      : this.menus.filter(m => m.category === cat);
  }

  // ── Cart ───────────────────────────────────────────────────────────────────

  addToCart(menu: Menu) {
    // POST /api/cart → { success, cart }
    this.cartService.addToCart({ menuId: menu._id, quantity: 1 }).subscribe({
      next: () => {
        this.addedItems.add(menu._id);
        setTimeout(() => this.addedItems.delete(menu._id), 2000);
      },
      error: (err) => alert(err?.error?.message || 'Could not add item.')
    });
  }

  isAdded(menu: Menu): boolean { return this.addedItems.has(menu._id); }

  trackByMenu(_: number, m: Menu): string { return m._id; }
}