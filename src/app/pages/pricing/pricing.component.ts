import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServicesService } from '../../services/services.service';
import { ServiceCategory, Service } from '../../models/service.model';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.css'
})
export class PricingComponent implements OnInit {
  categories = signal<ServiceCategory[]>([]);
  services = signal<Service[]>([]);
  loading = signal(true);

  constructor(private servicesService: ServicesService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.servicesService.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.loadServices();
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        this.loading.set(false);
      }
    });
  }

  loadServices(): void {
    this.servicesService.getServices().subscribe({
      next: (services) => {
        this.services.set(services);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading services:', err);
        this.loading.set(false);
      }
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
  }

  getServicesByCategory(categoryId: number): Service[] {
    return this.services().filter(s => s.category.id === categoryId);
  }
}

