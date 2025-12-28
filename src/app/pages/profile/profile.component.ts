import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { UserStats } from '../../models/user-stats.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  stats = signal<UserStats | null>(null);
  loading = signal(true);
  saving = signal(false);
  error = signal('');
  success = signal('');

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    public authService: AuthService
  ) {
    this.profileForm = this.fb.group({
      fullName: [''],
      phoneNumber: ['']
    });
  }

  ngOnInit(): void {
    this.loadProfile();
    this.loadStats();
  }

  loadProfile(): void {
    this.loading.set(true);
    this.userService.getProfile().subscribe({
      next: (user) => {
        this.profileForm.patchValue({
          fullName: user.fullName,
          phoneNumber: user.phoneNumber || ''
        });
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading profile:', err);
        this.loading.set(false);
      }
    });
  }

  loadStats(): void {
    this.userService.getStats().subscribe({
      next: (stats) => {
        this.stats.set(stats);
      },
      error: (err) => {
        console.error('Error loading stats:', err);
      }
    });
  }

  onSubmit(): void {
    if (this.profileForm.valid) {
      this.saving.set(true);
      this.error.set('');
      this.success.set('');
      this.userService.updateProfile(this.profileForm.value).subscribe({
        next: (user) => {
          this.success.set('Cập nhật thông tin thành công!');
          if (this.authService.user()) {
            this.authService.getCurrentUser().subscribe();
          }
          this.saving.set(false);
        },
        error: (err) => {
          this.error.set(err.error?.message || 'Cập nhật thất bại. Vui lòng thử lại.');
          this.saving.set(false);
        }
      });
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
  }

  getUserLevelText(level: number): string {
    return `Cấp ${level}`;
  }
}

