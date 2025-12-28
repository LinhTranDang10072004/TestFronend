import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { RevenueSummary, DailyRevenue, ServiceRevenue, CategoryRevenue } from '../../../models/admin.model';

@Component({
  selector: 'app-admin-revenue',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-revenue.component.html',
  styleUrl: './admin-revenue.component.css'
})
export class AdminRevenueComponent implements OnInit {
  summary = signal<RevenueSummary | null>(null);
  dailyRevenue = signal<DailyRevenue[]>([]);
  serviceRevenue = signal<ServiceRevenue[]>([]);
  categoryRevenue = signal<CategoryRevenue[]>([]);
  loading = signal(true);
  error = signal('');

  startDate = signal<string>('');
  endDate = signal<string>('');

  constructor(private adminService: AdminService) {
    // Set default dates (30 days ago to today)
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    this.endDate.set(today.toISOString().split('T')[0]);
    this.startDate.set(thirtyDaysAgo.toISOString().split('T')[0]);
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.error.set('');

    const params = {
      startDate: this.startDate(),
      endDate: this.endDate()
    };

    // Load all data in parallel
    this.adminService.getRevenueSummary(params).subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Không thể tải tổng quan doanh số');
        this.loading.set(false);
      }
    });

    this.adminService.getDailyRevenue(params).subscribe({
      next: (data) => {
        this.dailyRevenue.set(data);
      },
      error: (err) => {
        console.error('Error loading daily revenue:', err);
      }
    });

    this.adminService.getRevenueByService(params).subscribe({
      next: (data) => {
        this.serviceRevenue.set(data);
      },
      error: (err) => {
        console.error('Error loading service revenue:', err);
      }
    });

    this.adminService.getRevenueByCategory(params).subscribe({
      next: (data) => {
        this.categoryRevenue.set(data);
      },
      error: (err) => {
        console.error('Error loading category revenue:', err);
      }
    });
  }

  applyFilters(): void {
    this.loadData();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
  }
}

