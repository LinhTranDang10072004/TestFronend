import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ServicesService } from '../../services/services.service';
import { NotificationsService } from '../../services/notifications.service';
import { ServiceCategory, Service } from '../../models/service.model';
import { Notification } from '../../models/notification.model';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent implements OnInit {
  categories = signal<ServiceCategory[]>([]);
  services = signal<Service[]>([]);
  notifications = signal<Notification[]>([]);
  selectedCategoryId = signal<number | null>(null);
  sidebarOpen = signal(true);

  constructor(
    public authService: AuthService,
    private servicesService: ServicesService,
    private notificationsService: NotificationsService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadServices();
    this.loadNotifications();
  }

  loadCategories(): void {
    this.servicesService.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      error: (err) => console.error('Error loading categories:', err)
    });
  }

  loadServices(categoryId?: number): void {
    this.servicesService.getServices(categoryId).subscribe({
      next: (services) => {
        this.services.set(services);
        this.selectedCategoryId.set(categoryId || null);
      },
      error: (err) => console.error('Error loading services:', err)
    });
  }

  loadNotifications(): void {
    this.notificationsService.getNotifications(5).subscribe({
      next: (notifications) => this.notifications.set(notifications),
      error: (err) => console.error('Error loading notifications:', err)
    });
  }

  toggleSidebar(): void {
    this.sidebarOpen.update(open => !open);
  }

  logout(): void {
    this.authService.logout();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
  }

  getUserLevelText(level: number): string {
    return `Thành viên Cấp ${level}`;
  }

  getServiceIcon(serviceName: string): string {
    if (serviceName.includes('Like')) return '👍';
    if (serviceName.includes('Share')) return '➡';
    if (serviceName.includes('Comment')) return '💬';
    if (serviceName.includes('LiveStream') || serviceName.includes('mắt')) return '👁️';
    if (serviceName.includes('Follow')) return '👤';
    if (serviceName.includes('Fanpage')) return 'f';
    if (serviceName.includes('Group') || serviceName.includes('Member')) return '👥';
    if (serviceName.includes('Video') || serviceName.includes('view')) return '🎬';
    if (serviceName.includes('đánh giá') || serviceName.includes('Review')) return '⭐';
    if (serviceName.includes('Story')) return '🎬';
    if (serviceName.includes('Tiktok')) return '🎵';
    return '•';
  }

  getServicesByCategory(categoryId: number): Service[] {
    return this.services().filter(s => s.category.id === categoryId);
  }
}

