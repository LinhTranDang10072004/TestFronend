import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { OrdersResponse, AdminOrder } from '../../../models/admin.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.css'
})
export class AdminOrdersComponent implements OnInit {
  ordersResponse = signal<OrdersResponse | null>(null);
  loading = signal(true);
  error = signal('');

  currentPage = signal(1);
  pageSize = signal(50);
  statusFilter = signal<string>('');
  startDate = signal<string>('');
  endDate = signal<string>('');

  constructor(private adminService: AdminService) {
    // Set default dates
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    this.endDate.set(today.toISOString().split('T')[0]);
    this.startDate.set(thirtyDaysAgo.toISOString().split('T')[0]);
  }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.error.set('');

    const params: any = {
      page: this.currentPage(),
      pageSize: this.pageSize()
    };

    if (this.statusFilter()) {
      params.status = this.statusFilter();
    }
    if (this.startDate()) {
      params.startDate = this.startDate();
    }
    if (this.endDate()) {
      params.endDate = this.endDate();
    }

    this.adminService.getOrders(params).subscribe({
      next: (data) => {
        this.ordersResponse.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Không thể tải danh sách đơn hàng');
        this.loading.set(false);
      }
    });
  }

  applyFilters(): void {
    this.currentPage.set(1);
    this.loadOrders();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadOrders();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN') + ' ' + date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  }

  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      'Completed': 'success',
      'Processing': 'processing',
      'Pending': 'pending',
      'Failed': 'error',
      'Cancelled': 'cancelled'
    };
    return statusMap[status] || '';
  }
}

