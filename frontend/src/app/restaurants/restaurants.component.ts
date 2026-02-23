import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { RestaurantService, Restaurant, RestaurantFilters } from '../service/restaurant.service';

@Component({
  selector: 'app-restaurants',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule],
  templateUrl: './restaurants.component.html',
  styleUrl: './restaurants.component.css'
})
export class RestaurantsComponent implements OnInit {
  restaurants: Restaurant[] = [];
  filteredRestaurants: Restaurant[] = [];
  loading = true;
  error = '';

  searchQuery = '';
  openOnly = false;
  selectedCuisine = '';

  // Derive unique cuisines from loaded data
  get cuisineOptions(): string[] {
    const all = this.restaurants.flatMap(r => r.cuisine);
    return [...new Set(all)].sort();
  }

  constructor(
    private router: Router,
    private restaurantService: RestaurantService
  ) {}

  ngOnInit() {
    this.loadRestaurants();
  }

  // ── Data ───────────────────────────────────────────────────────────────────

  loadRestaurants() {
    this.loading = true;
    this.error = '';

    // GET /api/restaurant → { success, count, restaurants }
    this.restaurantService.getRestaurants().subscribe({
      next: (res) => {
        this.restaurants = res.restaurants;
        this.filteredRestaurants = res.restaurants;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load restaurants. Please try again.';
        this.loading = false;
      }
    });
  }

  // ── Filtering ──────────────────────────────────────────────────────────────

  applyFilters() {
    let items = [...this.restaurants];

    if (this.openOnly) {
      items = items.filter(r => r.isOpen);
    }

    if (this.selectedCuisine) {
      items = items.filter(r => r.cuisine.includes(this.selectedCuisine));
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      items = items.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.address?.toLowerCase().includes(q) ||
        r.cuisine.some(c => c.toLowerCase().includes(q))
      );
    }

    this.filteredRestaurants = items;
  }

  onSearchChange() {
    this.applyFilters();
  }

  toggleOpenOnly() {
    this.openOnly = !this.openOnly;
    this.applyFilters();
  }

  onCuisineChange() {
    this.applyFilters();
  }

  clearFilters() {
    this.searchQuery = '';
    this.openOnly = false;
    this.selectedCuisine = '';
    this.filteredRestaurants = [...this.restaurants];
  }

  // ── Navigation ─────────────────────────────────────────────────────────────

  goToDetails(id: string) {
    this.router.navigate(['/detail', id]);
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  getRatingStars(rating: number): string {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  }

  trackByRestaurant(_: number, r: Restaurant): string {
    return r._id;
  }
}