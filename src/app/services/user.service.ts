import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { User } from '../models/user.model';
import { UserStats } from '../models/user-stats.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  constructor(private api: ApiService) {}

  getProfile(): Observable<User> {
    return this.api.get<User>('/user/profile');
  }

  updateProfile(data: { fullName?: string; phoneNumber?: string }): Observable<User> {
    return this.api.put<User>('/user/profile', data);
  }

  getStats(): Observable<UserStats> {
    return this.api.get<UserStats>('/user/stats');
  }
}

