import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.apiUrl || 'https://localhost:5001/api';
  private platformId = inject(PLATFORM_ID);

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    let token: string | null = null;
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token');
    }
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    });
  }

  get<T>(endpoint: string, params?: any): Observable<T> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }
    
    const url = `${this.baseUrl}${endpoint}`;
    const headers = this.getHeaders();
    const token = headers.get('Authorization');
    
    console.log(`[ApiService] GET ${url}`);
    console.log(`[ApiService] Token exists:`, !!token);
    console.log(`[ApiService] Params:`, params);
    
    return this.http.get<T>(url, {
      headers: headers,
      params: httpParams
    });
  }

  post<T>(endpoint: string, body: any): Observable<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = this.getHeaders();
    const token = headers.get('Authorization');
    
    console.log(`[ApiService] POST ${url}`);
    console.log(`[ApiService] Token exists:`, !!token);
    console.log(`[ApiService] Body:`, body);
    
    return this.http.post<T>(url, body, {
      headers: headers
    });
  }

  put<T>(endpoint: string, body: any): Observable<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = this.getHeaders();
    const token = headers.get('Authorization');
    
    console.log(`[ApiService] PUT ${url}`);
    console.log(`[ApiService] Token exists:`, !!token);
    console.log(`[ApiService] Body:`, body);
    
    return this.http.put<T>(url, body, {
      headers: headers
    });
  }

  delete<T>(endpoint: string): Observable<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = this.getHeaders();
    const token = headers.get('Authorization');
    
    console.log(`[ApiService] DELETE ${url}`);
    console.log(`[ApiService] Token exists:`, !!token);
    
    // Handle 204 No Content response for delete operations
    return this.http.delete<T>(url, {
      headers: headers,
      observe: 'response'
    }).pipe(
      map(response => {
        // If status is 204, return null (no body)
        if (response.status === 204) {
          return null as any;
        }
        return response.body as T;
      })
    );
  }
}

