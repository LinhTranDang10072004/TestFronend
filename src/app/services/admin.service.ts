import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { environment } from '../../environments/environment';
import {
  RevenueSummary,
  DailyRevenue,
  ServiceRevenue,
  CategoryRevenue,
  OrdersResponse,
  AdminDashboard
} from '../models/admin.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private adminBaseUrl = '/admin';
  private platformId = inject(PLATFORM_ID);

  constructor(
    private api: ApiService,
    private http: HttpClient
  ) {}

  private getBaseUrl(): string {
    return environment.apiUrl || 'https://localhost:5001/api';
  }

  private getAuthHeaders(): HttpHeaders {
    let token: string | null = null;
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token');
    }
    return new HttpHeaders({
      ...(token && { Authorization: `Bearer ${token}` })
    });
  }

  // ========== REVENUE & STATISTICS ==========

  getRevenueSummary(params?: { startDate?: string; endDate?: string }): Observable<RevenueSummary> {
    return this.api.get<RevenueSummary>(`${this.adminBaseUrl}/revenue/summary`, params);
  }

  getDailyRevenue(params?: { startDate?: string; endDate?: string }): Observable<DailyRevenue[]> {
    return this.api.get<DailyRevenue[]>(`${this.adminBaseUrl}/revenue/daily`, params);
  }

  getRevenueByService(params?: { startDate?: string; endDate?: string }): Observable<ServiceRevenue[]> {
    return this.api.get<ServiceRevenue[]>(`${this.adminBaseUrl}/revenue/by-service`, params);
  }

  getRevenueByCategory(params?: { startDate?: string; endDate?: string }): Observable<CategoryRevenue[]> {
    return this.api.get<CategoryRevenue[]>(`${this.adminBaseUrl}/revenue/by-category`, params);
  }

  getOrders(params?: {
    page?: number;
    pageSize?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Observable<OrdersResponse> {
    return this.api.get<OrdersResponse>(`${this.adminBaseUrl}/orders`, params);
  }

  getDashboard(): Observable<AdminDashboard> {
    return this.api.get<AdminDashboard>(`${this.adminBaseUrl}/dashboard`);
  }
}

