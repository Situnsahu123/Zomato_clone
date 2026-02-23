import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user?.role === 'admin') return true;
    } catch {
      // malformed data — deny
    }

    this.router.navigate(['/home']);
    return false;
  }
}