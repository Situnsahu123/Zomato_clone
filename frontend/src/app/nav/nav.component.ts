import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './nav.component.html',
  styleUrls: ['./nav.component.css']
})
export class NavComponent implements OnInit {
  isMenuOpen = false;
  isSearchOpen = false;
  isScrolled = false;
  searchQuery = '';
  cartCount = 0; // wire up to your cart service

  navLinks = [
    { path: '/home',       label: 'Home',        icon: '⌂',  exact: true  },
    { path: '/fastfood',   label: 'Fast Food',   icon: '🍔', exact: false },
    { path: '/cart',       label: 'Cart',        icon: '🛒', exact: false },
    { path: '/orders',     label: 'Orders',      icon: '📋', exact: false },
    { path: '/restaurant', label: 'Restaurants', icon: '🍽', exact: false },
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    // Optional: subscribe to a CartService to get live count
    // this.cartService.count$.subscribe(c => this.cartCount = c);
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled = window.scrollY > 20;
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeAll();
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
    if (this.isMenuOpen) this.isSearchOpen = false;
    document.body.style.overflow = this.isMenuOpen ? 'hidden' : '';
  }

  toggleSearch() {
    this.isSearchOpen = !this.isSearchOpen;
    if (this.isSearchOpen) this.isMenuOpen = false;
  }

  closeAll() {
    this.isMenuOpen = false;
    this.isSearchOpen = false;
    document.body.style.overflow = '';
  }

  onSearch() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/search'], { queryParams: { q: this.searchQuery } });
      this.closeAll();
      this.searchQuery = '';
    }
  }

  logout() {
    localStorage.clear();
    this.closeAll();
    this.router.navigate(['/login']);
  }
}