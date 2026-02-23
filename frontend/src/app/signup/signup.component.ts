import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';

import { AuthService, SignupPayload } from '../service/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [RouterLink, FormsModule, NgIf],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css'
})
export class SignupComponent {
  loading = false;
  error = '';
  showPassword = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSignup(data: SignupPayload) {
    if (!data.name || !data.email || !data.password) {
      this.error = 'All fields are required.';
      return;
    }

    this.loading = true;
    this.error = '';

    // POST /api/user/signup → { success, message, user }
    // Note: signup does NOT return a token — user must login after registering
    this.authService.signup(data).subscribe({
      next: () => {
        // Auto-login after successful signup
        this.authService.login({ email: data.email, password: data.password }).subscribe({
          next: (loginRes) => {
            this.authService.saveToken(loginRes.token);
            localStorage.setItem('user', JSON.stringify(loginRes.user));
            this.router.navigate(['/home']);
          },
          error: () => {
            // Signup worked but auto-login failed — send to login page
            this.router.navigate(['/login']);
          }
        });
      },
      error: (err) => {
        this.error = err?.error?.message || 'Signup failed. Please try again.';
        this.loading = false;
      }
    });
  }
}