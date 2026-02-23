import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';

import { AuthService, LoginPayload } from '../service/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, FormsModule, NgIf],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  loading = false;
  error = '';
  showPassword = false;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    // Already logged in → redirect immediately
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/home']);
    }
  }

  onLogin(data: LoginPayload) {
    if (!data.email || !data.password) {
      this.error = 'Email and password are required.';
      return;
    }

    this.loading = true;
    this.error = '';

    // POST /api/user/login → { success, message, token, user }
    this.authService.login(data).subscribe({
      next: (res) => {
        // Use AuthService helper instead of raw localStorage calls
        this.authService.saveToken(res.token);
        localStorage.setItem('user', JSON.stringify(res.user));

        // Role-based redirect — admin goes to dashboard, user goes home
        const destination = res.user.role === 'admin' ? '/admin' : '/home';
        this.router.navigate([destination]);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Invalid email or password.';
        this.loading = false;
      }
    });
  }
}