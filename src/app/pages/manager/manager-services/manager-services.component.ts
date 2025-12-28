import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { ManagerService } from '../../../services/manager.service';
import { AdminService as AdminServiceModel, AdminCategory, CreateServiceRequest, UpdateServiceRequest } from '../../../models/admin.model';

@Component({
  selector: 'app-manager-services',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './manager-services.component.html',
  styleUrl: './manager-services.component.css'
})
export class ManagerServicesComponent implements OnInit {
  services = signal<AdminServiceModel[]>([]);
  categories = signal<AdminCategory[]>([]);
  loading = signal(true);
  showForm = signal(false);
  editingService = signal<AdminServiceModel | null>(null);
  error = signal('');
  success = signal('');
  searchTerm = signal('');

  serviceForm: FormGroup;
  filterCategoryId = signal<number | null>(null);

  constructor(
    private managerService: ManagerService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.serviceForm = this.fb.group({
      serviceCategoryId: ['', Validators.required],
      name: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['', Validators.maxLength(1000)],
      basePrice: [0, [Validators.required, Validators.min(0)]],
      unit: ['đ', [Validators.required, Validators.maxLength(20)]],
      minQuantity: [1, [Validators.required, Validators.min(1)]],
      maxQuantity: [null],
      isActive: [true],
      displayOrder: [0],
      server: [null],
      videoUrl: [null, Validators.maxLength(500)],
      slug: [null, Validators.maxLength(200)],
      detailContent: [null],
      prices: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadServices();
  }

  get pricesFormArray(): FormArray {
    return this.serviceForm.get('prices') as FormArray;
  }

  addPriceFormGroup(): void {
    const priceGroup = this.fb.group({
      id: [null],
      userLevel: [1, [Validators.required, Validators.min(1), Validators.max(4)]],
      pricePerUnit: [0, [Validators.required, Validators.min(0)]]
    });
    this.pricesFormArray.push(priceGroup);
  }

  removePriceFormGroup(index: number): void {
    this.pricesFormArray.removeAt(index);
  }

  loadCategories(): void {
    this.managerService.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
      },
      error: (err) => {
        console.error('Error loading categories:', err);
      }
    });
  }

  loadServices(): void {
    this.loading.set(true);
    const params: any = {};
    if (this.filterCategoryId()) {
      params.categoryId = this.filterCategoryId();
    }

    console.log('[ManagerServicesComponent] Loading services with params:', params);
    this.managerService.getServices(params).subscribe({
      next: (services) => {
        console.log('[ManagerServicesComponent] Services loaded successfully:', services);
        this.services.set(services);
        this.loading.set(false);
        this.error.set(''); // Clear any previous errors
      },
      error: (err) => {
        console.error('[ManagerServicesComponent] Error loading services:', err);
        console.error('[ManagerServicesComponent] Error status:', err.status);
        console.error('[ManagerServicesComponent] Error message:', err.error);
        const errorMessage = err.error?.message || 
                           (err.error?.errors ? JSON.stringify(err.error.errors) : null) ||
                           `Không thể tải danh sách dịch vụ (${err.status || 'Unknown'})`;
        this.error.set(errorMessage);
        this.loading.set(false);
      }
    });
  }

  getFilteredServices(): AdminServiceModel[] {
    let filtered = this.services();
    
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(term) ||
        s.description?.toLowerCase().includes(term)
      );
    }
    
    return filtered;
  }

  openCreateForm(): void {
    this.editingService.set(null);
    this.serviceForm.reset({
      serviceCategoryId: '',
      name: '',
      description: '',
      basePrice: 0,
      unit: 'đ',
      minQuantity: 1,
      maxQuantity: null,
      isActive: true,
      displayOrder: 0,
      server: null,
      videoUrl: null,
      slug: null,
      detailContent: null
    });
    this.pricesFormArray.clear();
      // Add default prices for all 4 user levels
      for (let i = 1; i <= 4; i++) {
        const priceGroup = this.fb.group({
          id: [0],  // 0 = new price (for create)
          userLevel: [i, [Validators.required, Validators.min(1), Validators.max(4)]],
          pricePerUnit: [0, [Validators.required, Validators.min(0)]]
        });
        this.pricesFormArray.push(priceGroup);
      }
    this.showForm.set(true);
    this.error.set('');
    this.success.set('');
  }

  openEditForm(service: AdminServiceModel): void {
    // Load full service data from API to ensure we have all fields including prices
    this.loading.set(true);
    this.managerService.getServiceById(service.id).subscribe({
      next: (fullService) => {
        this.editingService.set(fullService);
        this.serviceForm.patchValue({
          serviceCategoryId: fullService.serviceCategoryId || fullService.category.id,
          name: fullService.name,
          description: fullService.description || '',
          basePrice: fullService.basePrice,
          unit: fullService.unit,
          minQuantity: fullService.minQuantity,
          maxQuantity: fullService.maxQuantity,
          isActive: fullService.isActive,
          displayOrder: fullService.displayOrder,
          server: fullService.server || '',
          videoUrl: fullService.videoUrl || '',
          slug: fullService.slug || '',
          detailContent: fullService.detailContent || ''
        });

        this.pricesFormArray.clear();
        if (fullService.prices && fullService.prices.length > 0) {
          // Load existing prices with their IDs
          fullService.prices.forEach(price => {
            const priceGroup = this.fb.group({
              id: [price.id || 0],  // Use existing id or 0 if new
              userLevel: [price.userLevel, [Validators.required, Validators.min(1), Validators.max(4)]],
              pricePerUnit: [price.pricePerUnit, [Validators.required, Validators.min(0)]]
            });
            this.pricesFormArray.push(priceGroup);
          });
        } else {
          // Add default prices for all 4 user levels if none exist
          for (let i = 1; i <= 4; i++) {
            const priceGroup = this.fb.group({
              id: [0],  // 0 = new price
              userLevel: [i, [Validators.required, Validators.min(1), Validators.max(4)]],
              pricePerUnit: [fullService.basePrice, [Validators.required, Validators.min(0)]]
            });
            this.pricesFormArray.push(priceGroup);
          }
        }

        this.loading.set(false);
        this.showForm.set(true);
        this.error.set('');
        this.success.set('');
      },
      error: (err) => {
        console.error('Error loading service details:', err);
        this.error.set(err.error?.message || 'Không thể tải chi tiết dịch vụ');
        this.loading.set(false);
      }
    });
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingService.set(null);
    this.serviceForm.reset();
    this.pricesFormArray.clear();
  }

  onSubmit(): void {
    if (this.serviceForm.valid) {
      const formValue = this.serviceForm.value;
      
      // Process prices according to API spec:
      // - Create: No id field needed
      // - Update: id = 0 for new price, id > 0 for existing price
      const prices = (formValue.prices || []).map((price: any) => {
        if (this.editingService()) {
          // Update: Send id (0 for new, > 0 for existing)
          // If id is null/undefined, treat as new price (id = 0)
          const priceId = price.id !== null && price.id !== undefined ? price.id : 0;
          return {
            id: priceId,
            userLevel: price.userLevel,
            pricePerUnit: price.pricePerUnit
          };
        } else {
          // Create: No id field at all
          return {
            userLevel: price.userLevel,
            pricePerUnit: price.pricePerUnit
          };
        }
      });

      if (this.editingService()) {
        // Update - only send changed fields
        const updateData: UpdateServiceRequest = {};
        
        if (formValue.serviceCategoryId) updateData.serviceCategoryId = formValue.serviceCategoryId;
        if (formValue.name) updateData.name = formValue.name;
        if (formValue.description !== undefined) updateData.description = formValue.description || undefined;
        if (formValue.basePrice !== undefined) updateData.basePrice = formValue.basePrice;
        if (formValue.unit) updateData.unit = formValue.unit;
        if (formValue.minQuantity !== undefined) updateData.minQuantity = formValue.minQuantity;
        if (formValue.maxQuantity !== undefined) updateData.maxQuantity = formValue.maxQuantity || null;
        if (formValue.isActive !== undefined) updateData.isActive = formValue.isActive;
        if (formValue.displayOrder !== undefined) updateData.displayOrder = formValue.displayOrder;
        if (formValue.server !== undefined) updateData.server = formValue.server || null;
        if (formValue.videoUrl !== undefined) updateData.videoUrl = formValue.videoUrl || null;
        if (formValue.slug !== undefined) updateData.slug = formValue.slug || null;
        if (formValue.detailContent !== undefined) updateData.detailContent = formValue.detailContent || null;
        
        // Always send prices if form has prices
        if (prices.length > 0) {
          updateData.prices = prices;
        }

        this.managerService.updateService(this.editingService()!.id, updateData).subscribe({
          next: () => {
            this.success.set('Cập nhật dịch vụ thành công');
            this.loadServices();
            setTimeout(() => this.closeForm(), 1500);
          },
          error: (err) => {
            console.error('Error updating service:', err);
            const errorMessage = err.error?.message || 
                               (err.error?.errors ? JSON.stringify(err.error.errors) : null) ||
                               'Không thể cập nhật dịch vụ';
            this.error.set(errorMessage);
          }
        });
      } else {
        // Create - send all required fields
        const createData: CreateServiceRequest = {
          serviceCategoryId: formValue.serviceCategoryId,
          name: formValue.name,
          description: formValue.description || undefined,
          basePrice: formValue.basePrice,
          unit: formValue.unit,
          minQuantity: formValue.minQuantity,
          maxQuantity: formValue.maxQuantity || null,
          isActive: formValue.isActive !== undefined ? formValue.isActive : true,
          displayOrder: formValue.displayOrder || 0,
          server: formValue.server || null,
          videoUrl: formValue.videoUrl || null,
          slug: formValue.slug || null,
          detailContent: formValue.detailContent || null,
          prices: prices.length > 0 ? prices : undefined
        };

        this.managerService.createService(createData).subscribe({
          next: () => {
            this.success.set('Tạo dịch vụ thành công');
            this.loadServices();
            setTimeout(() => this.closeForm(), 1500);
          },
          error: (err) => {
            console.error('Error creating service:', err);
            const errorMessage = err.error?.message || 
                               (err.error?.errors ? JSON.stringify(err.error.errors) : null) ||
                               'Không thể tạo dịch vụ';
            this.error.set(errorMessage);
          }
        });
      }
    }
  }

  deleteService(id: number): void {
    if (confirm('Bạn có chắc chắn muốn xóa dịch vụ này? Nếu dịch vụ có đơn hàng, bạn sẽ không thể xóa.')) {
      this.managerService.deleteService(id).subscribe({
        next: () => {
          this.success.set('Xóa dịch vụ thành công');
          this.loadServices();
        },
        error: (err) => {
          console.error('Error deleting service:', err);
          const errorMessage = err.error?.message || 'Không thể xóa dịch vụ. Có thể dịch vụ đang có đơn hàng.';
          this.error.set(errorMessage);
        }
      });
    }
  }

  toggleServiceStatus(service: AdminServiceModel): void {
    this.managerService.updateService(service.id, { isActive: !service.isActive }).subscribe({
      next: () => {
        this.success.set(`Đã ${!service.isActive ? 'kích hoạt' : 'tắt'} dịch vụ`);
        this.error.set(''); // Clear errors
        this.loadServices();
      },
      error: (err) => {
        console.error('Error toggling service status:', err);
        const errorMessage = err.error?.message || 'Không thể cập nhật trạng thái';
        this.error.set(errorMessage);
        this.success.set(''); // Clear success
      }
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
  }

  applyFilters(): void {
    this.loadServices();
  }

  clearFilters(): void {
    this.filterCategoryId.set(null);
    this.searchTerm.set('');
    this.loadServices();
  }
}

