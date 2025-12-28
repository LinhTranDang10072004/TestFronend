import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/admin/login']);
    return false;
  }

  const user = authService.user();
  if (!user) {
    router.navigate(['/admin/login']);
    return false;
  }

  // Lấy roles từ user theo đúng format API: user.roles là array
  const roles = user.roles || [];
  
  // Cho phép Admin hoặc Manager truy cập
  if (!roles.includes('Admin') && !roles.includes('Manager')) {
    router.navigate(['/']);
    return false;
  }

  return true;
};

export const managerGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/admin/login']);
    return false;
  }

  const user = authService.user();
  if (!user) {
    router.navigate(['/admin/login']);
    return false;
  }

  // Lấy roles từ user theo đúng format API: user.roles là array
  const roles = user.roles || [];
  
  // Cho phép Manager hoặc Admin (vì Admin có thể có cả 2 roles và có thể quản lý Service/Category)
  if (!roles.includes('Manager') && !roles.includes('Admin')) {
    router.navigate(['/admin/login']);
    return false;
  }

  return true;
};

export const adminOnlyGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/admin/login']);
    return false;
  }

  const user = authService.user();
  if (!user) {
    router.navigate(['/admin/login']);
    return false;
  }

  // Lấy roles từ user theo đúng format API: user.roles là array
  const roles = user.roles || [];
  
  // Chỉ cho phép Admin (chỉ Admin mới xem được doanh số)
  if (!roles.includes('Admin')) {
    router.navigate(['/admin/login']);
    return false;
  }

  return true;
};

