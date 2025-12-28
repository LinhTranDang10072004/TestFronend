import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.css'
})
export class AdminLoginComponent {
  loginForm: FormGroup;
  error = signal('');
  loading = signal(false);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.loading.set(true);
      this.error.set('');
      
      this.authService.login({
        email: this.loginForm.value.email,
        password: this.loginForm.value.password
      }).subscribe({
        next: (response) => {
          console.log('Admin login response:', response);
          console.log('Admin login response user:', response.user);
          console.log('Admin login response user roles:', response.user?.roles);
          
          // Kiểm tra roles từ login response trước
          const loginRoles = response.user?.roles || [];
          console.log('Roles from login response:', loginRoles);
          
          // Nếu login response đã có roles, sử dụng luôn
          if (loginRoles.length > 0) {
            this.loading.set(false);
            console.log('Using roles from login response:', loginRoles);
            
            if (loginRoles.includes('Admin')) {
              console.log('Admin user detected. Redirecting to /admin');
              this.router.navigate(['/admin']);
            } else if (loginRoles.includes('Manager')) {
              console.log('Manager user detected. Redirecting to /manager');
              this.router.navigate(['/manager']);
            } else {
              this.error.set('Bạn không có quyền truy cập Admin/Manager');
              this.authService.logout();
            }
            return;
          }
          
          // Nếu login response không có roles, gọi /api/auth/me để lấy đầy đủ thông tin
          // Đợi một chút để đảm bảo token đã được set vào localStorage
          setTimeout(() => {
            this.authService.getCurrentUser().subscribe({
              next: (user) => {
                this.loading.set(false);
                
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
                  // User thường không có quyền truy cập trang admin/manager
                  this.error.set('Bạn không có quyền truy cập Admin/Manager');
                  this.authService.logout();
                }
              },
              error: (err) => {
                // Nếu không lấy được user từ /api/auth/me, thử dùng response từ login
                this.loading.set(false);
                console.warn('Could not get full user info, using login response:', err);
                console.error('Error details:', err);
                
                const roles = response.user?.roles || [];
                console.log('Using roles from login response (fallback):', roles);
                
                if (roles.includes('Admin')) {
                  this.router.navigate(['/admin']);
                } else if (roles.includes('Manager')) {
                  this.router.navigate(['/manager']);
                } else {
                  this.error.set('Bạn không có quyền truy cập Admin/Manager');
                  this.authService.logout();
                }
              }
            });
          }, 100);
        },
        error: (err) => {
          this.error.set(err.error?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
          this.loading.set(false);
        }
      });
    }
  }
}

