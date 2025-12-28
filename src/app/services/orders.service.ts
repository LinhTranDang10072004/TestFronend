import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Order, CreateOrderRequest, OrdersResponse } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrdersService {
  constructor(private api: ApiService) {}

  createOrder(data: CreateOrderRequest): Observable<Order> {
    return this.api.post<Order>('/orders', data);
  }

  getOrders(page: number = 1, pageSize: number = 20): Observable<OrdersResponse> {
    return this.api.get<OrdersResponse>('/orders', { page, pageSize });
  }

  getOrder(id: number): Observable<Order> {
    return this.api.get<Order>(`/orders/${id}`);
  }
}

