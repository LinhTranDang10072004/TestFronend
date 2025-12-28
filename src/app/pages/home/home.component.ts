import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ServicesService } from '../../services/services.service';
import { AuthService } from '../../services/auth.service';
import { Service } from '../../models/service.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  services = signal<Service[]>([]);
  loading = signal(true);
  categories = signal<Map<number, Service[]>>(new Map());
  loginForm: FormGroup;
  loginError = signal('');
  loginLoading = signal(false);

  constructor(
    private servicesService: ServicesService,
    public authService: AuthService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    this.loadServices();
  }

  loadServices(): void {
    this.loading.set(true);
    this.servicesService.getServices().subscribe({
      next: (services) => {
        // Debug: Log để kiểm tra giá và routing từ API
        console.log('Services loaded:', services);
        services.forEach((service, index) => {
          console.log(`Service ${index + 1}:`, {
            id: service.id,
            name: service.name,
            slug: service.slug,
            basePrice: service.basePrice,
            unit: service.unit,
            title: service.title,
            route: service.slug ? `/dich-vu/${service.slug}` : `/services/${service.id}`
          });
        });
        
        this.services.set(services);
        
        // Nhóm services theo category
        const groupedByCategory = new Map<number, Service[]>();
        services.forEach(service => {
          const categoryId = service.category.id;
          if (!groupedByCategory.has(categoryId)) {
            groupedByCategory.set(categoryId, []);
          }
          groupedByCategory.get(categoryId)!.push(service);
        });
        this.categories.set(groupedByCategory);
        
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

  getServiceIcon(serviceName: string): string {
    // Cải thiện icons để giống hình ảnh
    if (serviceName.includes('Like') && !serviceName.includes('Comment')) return '👍';
    if (serviceName.includes('Share')) return '➡️';
    if (serviceName.includes('Comment')) return '💬';
    if (serviceName.includes('LiveStream') || serviceName.includes('mắt') || serviceName.includes('live')) return '👁️';
    if (serviceName.includes('Follow') && !serviceName.includes('Fanpage')) return '👤';
    if (serviceName.includes('Fanpage') || serviceName.includes('VipLike') || serviceName.includes('tích xanh')) return 'f';
    if (serviceName.includes('Group') || serviceName.includes('Member')) return '👥';
    if (serviceName.includes('Video') || serviceName.includes('view')) return '🎬';
    if (serviceName.includes('đánh giá') || serviceName.includes('Review')) return '⭐';
    if (serviceName.includes('Story')) return '🎬';
    if (serviceName.includes('Tiktok') || serviceName.includes('TikTok')) return '🎵';
    return '•';
  }

  // Tạo route cho service - luôn dùng ID để đảm bảo routing chính xác
  getServiceRoute(service: Service): string[] {
    // Ưu tiên dùng ID vì đảm bảo unique, slug có thể trùng hoặc null
    return ['/services', service.id.toString()];
  }

  // Debug khi click vào service
  onServiceClick(service: Service): void {
    console.log('Service clicked:', {
      id: service.id,
      name: service.name,
      slug: service.slug,
      route: this.getServiceRoute(service)
    });
  }

  // Lấy category name từ ID
  getCategoryName(categoryId: number): string {
    const services = this.services();
    const service = services.find(s => s.category.id === categoryId);
    return service?.category.name || 'Dịch vụ';
  }

  // Lấy services theo category
  getServicesByCategory(categoryId: number): Service[] {
    return this.categories().get(categoryId) || [];
  }

  // Lấy tất cả category IDs
  getCategoryIds(): number[] {
    return Array.from(this.categories().keys());
  }

  // Xử lý đăng nhập
  onLoginSubmit(): void {
    if (this.loginForm.valid) {
      this.loginLoading.set(true);
      this.loginError.set('');
      
      // Gọi API login với username và password
      this.authService.login({
        email: this.loginForm.value.username, // Backend có thể dùng email hoặc username
        password: this.loginForm.value.password
      }).subscribe({
        next: (response) => {
          console.log('Login response:', response);
          console.log('Login response user:', response.user);
          console.log('Login response user roles:', response.user?.roles);
          
          // Kiểm tra roles từ login response trước
          const loginRoles = response.user?.roles || [];
          console.log('Roles from login response:', loginRoles);
          
          // Nếu login response đã có roles, sử dụng luôn
          if (loginRoles.length > 0) {
            this.loginLoading.set(false);
            console.log('Using roles from login response:', loginRoles);
            
            if (loginRoles.includes('Admin')) {
              console.log('Admin user detected. Redirecting to /admin');
              this.router.navigate(['/admin']);
            } else if (loginRoles.includes('Manager')) {
              console.log('Manager user detected. Redirecting to /manager');
              this.router.navigate(['/manager']);
            } else {
              console.log('Regular user detected. Reloading page');
              window.location.reload();
            }
            return;
          }
          
          // Nếu login response không có roles, gọi /api/auth/me để lấy đầy đủ thông tin
          // Đợi một chút để đảm bảo token đã được set vào localStorage
          setTimeout(() => {
            this.authService.getCurrentUser().subscribe({
              next: (user) => {
                this.loginLoading.set(false);
                
                // Lấy roles từ user đầy đủ từ /api/auth/me
                // API trả về: user.roles là array: ["Manager"], ["Admin"], ["Admin", "Manager"], hoặc []
                const roles = user?.roles || [];
                
                console.log('Full user info from /api/auth/me:', user);
                console.log('User roles from /api/auth/me:', roles);
                console.log('User object keys:', Object.keys(user || {}));
                
                // Kiểm tra role và redirect theo đúng mô tả backend
                // Admin có thể có cả ["Admin", "Manager"] nhưng ưu tiên redirect đến /admin
                if (roles.includes('Admin')) {
                  // Admin → redirect to /admin (có thể xem doanh số)
                  console.log('Admin user detected. Redirecting to /admin');
                  this.router.navigate(['/admin']);
                } else if (roles.includes('Manager')) {
                  // Manager → redirect to /manager (chỉ quản lý Service/Category, không xem doanh số)
                  console.log('Manager user detected. Redirecting to /manager');
                  this.router.navigate(['/manager']);
                } else {
                  // User thường (roles: []) → reload page để cập nhật UI
                  console.log('Regular user detected. Reloading page');
                  window.location.reload();
                }
              },
              error: (err) => {
                // Nếu không lấy được user từ /api/auth/me, thử dùng response từ login
                this.loginLoading.set(false);
                console.warn('Could not get full user info, using login response:', err);
                console.error('Error details:', err);
                
                const roles = response.user?.roles || [];
                console.log('Using roles from login response (fallback):', roles);
                
                if (roles.includes('Admin')) {
                  this.router.navigate(['/admin']);
                } else if (roles.includes('Manager')) {
                  this.router.navigate(['/manager']);
                } else {
                  window.location.reload();
                }
              }
            });
          }, 100);
        },
        error: (err) => {
          this.loginError.set(err.error?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
          this.loginLoading.set(false);
        }
      });
    }
  }
}

