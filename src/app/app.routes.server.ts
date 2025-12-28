import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Static routes - prerender
  {
    path: '',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'login',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'register',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'pricing',
    renderMode: RenderMode.Prerender
  },
  // Dynamic routes - client-side rendering
  {
    path: 'dich-vu/:slug',
    renderMode: RenderMode.Client
  },
  {
    path: 'services/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'orders/:id',
    renderMode: RenderMode.Client
  },
  // Protected routes - client-side rendering
  {
    path: 'orders',
    renderMode: RenderMode.Client
  },
  {
    path: 'deposit',
    renderMode: RenderMode.Client
  },
  {
    path: 'profile',
    renderMode: RenderMode.Client
  },
  {
    path: 'admin/**',
    renderMode: RenderMode.Client
  },
  {
    path: 'manager/**',
    renderMode: RenderMode.Client
  },
  // Default - client-side rendering
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
