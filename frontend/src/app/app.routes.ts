import { Routes } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { AdminGuard } from './admin.guard';

import { LoginComponent } from './login/login.component';
import { SignupComponent } from './signup/signup.component';
import { HomeComponent } from './home/home.component';
import { FastfoodComponent } from './fastfood/fastfood.component';
import { CartComponent } from './cart/cart.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { OrderComponent } from './order/order.component';
import { RestaurantsComponent } from './restaurants/restaurants.component';
import { RestaurantDetailsComponent } from './restaurent-deatils/restaurent-deatils.component';
import { AdminComponent } from './admin/admin.component';

export const routes: Routes = [
  // ── Public ──────────────────────────────────────────────────────────────
  { path: 'login',  component: LoginComponent },
  { path: 'signup', component: SignupComponent },

  // ── Protected ────────────────────────────────────────────────────────────
  { path: 'home',       component: HomeComponent,              canActivate: [AuthGuard] },
  { path: 'fastfood',   component: FastfoodComponent,          canActivate: [AuthGuard] },
  { path: 'cart',       component: CartComponent,              canActivate: [AuthGuard] },
  { path: 'checkout',   component: CheckoutComponent,          canActivate: [AuthGuard] },
  { path: 'orders',     component: OrderComponent,             canActivate: [AuthGuard] },
  { path: 'restaurant', component: RestaurantsComponent,       canActivate: [AuthGuard] },
  { path: 'detail/:id', component: RestaurantDetailsComponent, canActivate: [AuthGuard] },

  // ── Admin only ────────────────────────────────────────────────────────────
  { path: 'admin', component: AdminComponent, canActivate: [AuthGuard, AdminGuard] },

  // ── Redirects ─────────────────────────────────────────────────────────────
  { path: '',   redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login', pathMatch: 'full' }
];