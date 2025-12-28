import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ManagerService } from '../../../services/manager.service';
import { AdminCategory, CreateCategoryRequest, UpdateCategoryRequest } from '../../../models/admin.model';

@Component({
  selector: 'app-manager-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './manager-categories.component.html',
  styleUrl: './manager-categories.component.css'
})
export class ManagerCategoriesComponent implements OnInit {
  categories = signal<AdminCategory[]>([]);
  loading = signal(true);
  showForm = signal(false);
  editingCategory = signal<AdminCategory | null>(null);
  error = signal('');
  success = signal('');

  categoryForm: FormGroup;

  constructor(
    private managerService: ManagerService,
    private fb: FormBuilder
  ) {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', Validators.maxLength(500)],
      displayOrder: [0],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.managerService.getCategories().subscribe({
      next: (categories) => {
        console.log('[ManagerCategoriesComponent] Categories loaded:', categories);
        this.categories.set(categories);
        this.loading.set(false);
        this.error.set(''); // Clear any previous errors
      },
      error: (err) => {
        console.error('[ManagerCategoriesComponent] Error loading categories:', err);
        const errorMessage = err.error?.message || 
                           (err.error?.errors ? JSON.stringify(err.error.errors) : null) ||
                           `Không thể tải danh sách danh mục (${err.status || 'Unknown'})`;
        this.error.set(errorMessage);
        this.loading.set(false);
      }
    });
  }

  openCreateForm(): void {
    this.editingCategory.set(null);
    this.categoryForm.reset({
      name: '',
      description: '',
      displayOrder: 0,
      isActive: true
    });
    this.showForm.set(true);
    this.error.set('');
    this.success.set('');
  }

  openEditForm(category: AdminCategory): void {
    this.editingCategory.set(category);
    this.categoryForm.patchValue({
      name: category.name,
      description: category.description || '',
      displayOrder: category.displayOrder,
      isActive: category.isActive
    });
    this.showForm.set(true);
    this.error.set('');
    this.success.set('');
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingCategory.set(null);
    this.categoryForm.reset();
  }

  onSubmit(): void {
    if (this.categoryForm.valid) {
      const formValue = this.categoryForm.value;
      const categoryData: CreateCategoryRequest | UpdateCategoryRequest = {
        name: formValue.name,
        description: formValue.description || undefined,
        displayOrder: formValue.displayOrder || 0,
        isActive: formValue.isActive
      };

      if (this.editingCategory()) {
        this.managerService.updateCategory(this.editingCategory()!.id, categoryData).subscribe({
          next: () => {
            this.success.set('Cập nhật danh mục thành công');
            this.error.set(''); // Clear errors
            this.loadCategories();
            setTimeout(() => this.closeForm(), 1500);
          },
          error: (err) => {
            console.error('Error updating category:', err);
            const errorMessage = err.error?.message || 
                               (err.error?.errors ? JSON.stringify(err.error.errors) : null) ||
                               'Không thể cập nhật danh mục';
            this.error.set(errorMessage);
            this.success.set(''); // Clear success
          }
        });
      } else {
        this.managerService.createCategory(categoryData as CreateCategoryRequest).subscribe({
          next: () => {
            this.success.set('Tạo danh mục thành công');
            this.error.set(''); // Clear errors
            this.loadCategories();
            setTimeout(() => this.closeForm(), 1500);
          },
          error: (err) => {
            console.error('Error creating category:', err);
            const errorMessage = err.error?.message || 
                               (err.error?.errors ? JSON.stringify(err.error.errors) : null) ||
                               'Không thể tạo danh mục';
            this.error.set(errorMessage);
            this.success.set(''); // Clear success
          }
        });
      }
    }
  }

  deleteCategory(id: number): void {
    if (confirm('Bạn có chắc chắn muốn xóa danh mục này? Nếu danh mục có dịch vụ, bạn sẽ không thể xóa.')) {
      this.managerService.deleteCategory(id).subscribe({
        next: () => {
          this.success.set('Xóa danh mục thành công');
          this.error.set(''); // Clear errors
          this.loadCategories();
        },
        error: (err) => {
          console.error('Error deleting category:', err);
          const errorMessage = err.error?.message || 'Không thể xóa danh mục. Có thể danh mục đang có dịch vụ.';
          this.error.set(errorMessage);
          this.success.set(''); // Clear success
        }
      });
    }
  }

  toggleCategoryStatus(category: AdminCategory): void {
    this.managerService.updateCategory(category.id, { isActive: !category.isActive }).subscribe({
      next: () => {
        this.success.set(`Đã ${!category.isActive ? 'kích hoạt' : 'tắt'} danh mục`);
        this.error.set(''); // Clear errors
        this.loadCategories();
      },
      error: (err) => {
        console.error('Error toggling category status:', err);
        const errorMessage = err.error?.message || 'Không thể cập nhật trạng thái';
        this.error.set(errorMessage);
        this.success.set(''); // Clear success
      }
    });
  }
}

