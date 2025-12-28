import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;
  error: string = '';
  loading: boolean = false;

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
      this.loading = true;
      this.error = '';
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          console.log('Login response:', response);
          console.log('Login response user:', response.user);
          console.log('Login response user roles:', response.user?.roles);
          
          // Kiểm tra roles từ login response trước
          const loginRoles = response.user?.roles || [];
          console.log('Roles from login response:', loginRoles);
          
          // Nếu login response đã có roles, sử dụng luôn
          if (loginRoles.length > 0) {
            this.loading = false;
            console.log('Using roles from login response:', loginRoles);
            
            if (loginRoles.includes('Admin')) {
              console.log('Admin user detected. Redirecting to /admin');
              this.router.navigate(['/admin']);
            } else if (loginRoles.includes('Manager')) {
              console.log('Manager user detected. Redirecting to /manager');
              this.router.navigate(['/manager']);
            } else {
              console.log('Regular user detected. Redirecting to home');
              this.router.navigate(['/']);
            }
            return;
          }
          
          // Nếu login response không có roles, gọi /api/auth/me để lấy đầy đủ thông tin
          // Đợi một chút để đảm bảo token đã được set vào localStorage
          setTimeout(() => {
            this.authService.getCurrentUser().subscribe({
              next: (user) => {
                this.loading = false;
                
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
                  // User thường (roles: []) → redirect về trang chủ
                  console.log('Regular user detected. Redirecting to home');
                  this.router.navigate(['/']);
                }
              },
              error: (err) => {
                // Nếu không lấy được user từ /api/auth/me, thử dùng response từ login
                this.loading = false;
                console.warn('Could not get full user info, using login response:', err);
                console.error('Error details:', err);
                
                const roles = response.user?.roles || [];
                console.log('Using roles from login response (fallback):', roles);
                
                if (roles.includes('Admin')) {
                  this.router.navigate(['/admin']);
                } else if (roles.includes('Manager')) {
                  this.router.navigate(['/manager']);
                } else {
                  this.router.navigate(['/']);
                }
              }
            });
          }, 100);
        },
        error: (err) => {
          this.error = err.error?.message || 'Đăng nhập thất bại. Vui lòng thử lại.';
          this.loading = false;
        }
      });
    }
  }
}

