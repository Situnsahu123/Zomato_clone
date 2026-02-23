import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { MenuService, Menu, MenuFilters } from '../service/menu.service';
import { RestaurantService } from '../service/restaurant.service';
import { CartService } from '../service/cart.service';

type Category = 'All' | 'Pizza' | 'Burger' | 'Drinks' | 'Dessert' | 'Indian' | 'Chinese';

@Component({
  selector: 'app-fastfood',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule],
  templateUrl: './fastfood.component.html',
  styleUrl: './fastfood.component.css'
})
export class FastfoodComponent implements OnInit {
  allMenus: Menu[] = [];
  filteredMenus: Menu[] = [];
  loading = true;
  error = '';
  restaurantNames: { [id: string]: string } = {};
  addedItems = new Set<string>();

  searchQuery = '';
  activeFilter: Category = 'All';
  vegOnly = false;

  categories: Category[] = ['All', 'Pizza', 'Burger', 'Drinks', 'Dessert', 'Indian', 'Chinese'];

  constructor(
    private menuService: MenuService,
    private restaurantService: RestaurantService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    this.loadMenus();
  }

  // ── Data loading ────────────────────────────────────────────────────────────

  loadMenus() {
    this.loading = true;
    this.error = '';

    // GET /api/menu → { success, count, items }
    this.menuService.getAllMenus().subscribe({
      next: (res) => {
        this.allMenus = res.items;
        this.filteredMenus = res.items;
        this.fetchRestaurantNames(res.items);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load menu. Please try again.';
        this.loading = false;
      }
    });
  }

  private fetchRestaurantNames(items: Menu[]) {
    const uniqueIds = [...new Set(items.map(m => m.restaurantId))];

    if (uniqueIds.length === 0) {
      this.loading = false;
      return;
    }

    // GET /api/restaurant/:id → { success, restaurant: { name, ... } }
    const requests = uniqueIds.map(id =>
      this.restaurantService.getRestaurantById(id).pipe(
        map(res => ({ id, name: res.restaurant.name })),
        catchError(() => of({ id, name: 'Unknown' }))
      )
    );

    forkJoin(requests).subscribe(results => {
      results.forEach(r => (this.restaurantNames[r.id] = r.name));
      this.loading = false;
    });
  }

  // ── Filtering ───────────────────────────────────────────────────────────────

  setFilter(category: Category) {
    this.activeFilter = category;
    this.applyClientFilters();
  }

  toggleVeg() {
    this.vegOnly = !this.vegOnly;
    this.applyClientFilters();
  }

  onSearchChange() {
    this.applyClientFilters();
  }

  applyClientFilters() {
    let items = [...this.allMenus];

    if (this.activeFilter !== 'All') {
      items = items.filter(m => m.category === this.activeFilter);
    }

    if (this.vegOnly) {
      items = items.filter(m => m.isVeg);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      items = items.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.description?.toLowerCase().includes(q) ||
        this.restaurantNames[m.restaurantId]?.toLowerCase().includes(q)
      );
    }

    this.filteredMenus = items;
  }

  clearFilters() {
    this.activeFilter = 'All';
    this.searchQuery = '';
    this.vegOnly = false;
    this.filteredMenus = [...this.allMenus];
  }

  // ── Cart ────────────────────────────────────────────────────────────────────

  addToCart(menu: Menu) {
    // POST /api/cart → { success, cart }
    // Backend fetches name/price/image from DB — only send menuId + quantity
    this.cartService.addToCart({ menuId: menu._id, quantity: 1 }).subscribe({
      next: () => {
        this.addedItems.add(menu._id);
        setTimeout(() => this.addedItems.delete(menu._id), 2000);
      },
      error: (err) => {
        alert(err?.error?.message || 'Could not add item. Please try again.');
      }
    });
  }

  isAdded(menu: Menu): boolean {
    return this.addedItems.has(menu._id);
  }

  trackByMenu(_: number, menu: Menu): string {
    return menu._id;
  }
}