import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard, managerGuard, adminOnlyGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'dich-vu/:slug',
        loadComponent: () => import('./pages/service-detail/service-detail.component').then(m => m.ServiceDetailComponent),
        data: { renderMode: 'client' }
      },
      {
        path: 'services/:id',
        loadComponent: () => import('./pages/service-detail/service-detail.component').then(m => m.ServiceDetailComponent),
        data: { renderMode: 'client' }
      },
      {
        path: 'orders',
        loadComponent: () => import('./pages/orders/orders.component').then(m => m.OrdersComponent),
        canActivate: [authGuard]
      },
      {
        path: 'orders/:id',
        loadComponent: () => import('./pages/order-detail/order-detail.component').then(m => m.OrderDetailComponent),
        canActivate: [authGuard],
        data: { renderMode: 'client' }
      },
      {
        path: 'deposit',
        loadComponent: () => import('./pages/deposit/deposit.component').then(m => m.DepositComponent),
        canActivate: [authGuard]
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent),
        canActivate: [authGuard]
      },
      {
        path: 'pricing',
        loadComponent: () => import('./pages/pricing/pricing.component').then(m => m.PricingComponent)
      }
    ]
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [adminOnlyGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
      },
      {
        path: 'revenue',
        loadComponent: () => import('./pages/admin/admin-revenue/admin-revenue.component').then(m => m.AdminRevenueComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./pages/admin/admin-orders/admin-orders.component').then(m => m.AdminOrdersComponent)
      }
    ]
  },
  {
    path: 'manager',
    loadComponent: () => import('./pages/manager/manager-layout/manager-layout.component').then(m => m.ManagerLayoutComponent),
    canActivate: [managerGuard],
    children: [
      {
        path: '',
        redirectTo: 'services',
        pathMatch: 'full'
      },
      {
        path: 'services',
        loadComponent: () => import('./pages/manager/manager-services/manager-services.component').then(m => m.ManagerServicesComponent)
      },
      {
        path: 'categories',
        loadComponent: () => import('./pages/manager/manager-categories/manager-categories.component').then(m => m.ManagerCategoriesComponent)
      }
    ]
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./pages/admin/admin-login/admin-login.component').then(m => m.AdminLoginComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
