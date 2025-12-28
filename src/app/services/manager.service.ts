import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { environment } from '../../environments/environment';
import {
  AdminService as AdminServiceModel,
  CreateServiceRequest,
  UpdateServiceRequest,
  AdminCategory,
  CreateCategoryRequest,
  UpdateCategoryRequest
} from '../models/admin.model';

@Injectable({
  providedIn: 'root'
})
export class ManagerService {
  private managerBaseUrl = '/manager';
  private platformId = inject(PLATFORM_ID);

  constructor(
    private api: ApiService,
    private http: HttpClient
  ) {}

  // ========== SERVICE MANAGEMENT ==========
  
  getServices(params?: { categoryId?: number }): Observable<AdminServiceModel[]> {
    console.log(`[ManagerService] getServices called with params:`, params);
    return this.api.get<AdminServiceModel[]>(`${this.managerBaseUrl}/services`, params);
  }

  getServiceById(id: number): Observable<AdminServiceModel> {
    console.log(`[ManagerService] getServiceById called with id: ${id}`);
    return this.api.get<AdminServiceModel>(`${this.managerBaseUrl}/services/${id}`);
  }

  createService(service: CreateServiceRequest): Observable<AdminServiceModel> {
    return this.api.post<AdminServiceModel>(`${this.managerBaseUrl}/services`, service);
  }

  updateService(id: number, service: UpdateServiceRequest): Observable<AdminServiceModel> {
    return this.api.put<AdminServiceModel>(`${this.managerBaseUrl}/services/${id}`, service);
  }

  deleteService(id: number): Observable<void> {
    return this.api.delete<void>(`${this.managerBaseUrl}/services/${id}`);
  }

  // ========== CATEGORY MANAGEMENT ==========

  getCategories(): Observable<AdminCategory[]> {
    return this.api.get<AdminCategory[]>(`${this.managerBaseUrl}/categories`);
  }

  getCategoryById(id: number): Observable<AdminCategory> {
    return this.api.get<AdminCategory>(`${this.managerBaseUrl}/categories/${id}`);
  }

  createCategory(category: CreateCategoryRequest): Observable<AdminCategory> {
    return this.api.post<AdminCategory>(`${this.managerBaseUrl}/categories`, category);
  }

  updateCategory(id: number, category: UpdateCategoryRequest): Observable<AdminCategory> {
    return this.api.put<AdminCategory>(`${this.managerBaseUrl}/categories/${id}`, category);
  }

  deleteCategory(id: number): Observable<void> {
    return this.api.delete<void>(`${this.managerBaseUrl}/categories/${id}`);
  }
}

