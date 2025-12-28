import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Notification } from '../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {
  constructor(private api: ApiService) {}

  getNotifications(limit?: number): Observable<Notification[]> {
    return this.api.get<Notification[]>('/notifications', limit ? { limit } : {});
  }

  getNotification(id: number): Observable<Notification> {
    return this.api.get<Notification>(`/notifications/${id}`);
  }
}

