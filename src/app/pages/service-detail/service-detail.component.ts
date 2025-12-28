import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HttpErrorResponse } from '@angular/common/http';
import { ServicesService } from '../../services/services.service';
import { OrdersService } from '../../services/orders.service';
import { AuthService } from '../../services/auth.service';
import { 
  ServiceDetailResponse, 
  ServiceDetail,
  ErrorResponse,
  isServiceDetailResponse,
  isErrorResponse
} from '../../models/service.model';

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './service-detail.component.html',
  styleUrl: './service-detail.component.css'
})
export class ServiceDetailComponent implements OnInit {
  serviceDetail = signal<ServiceDetailResponse | null>(null);
  orderForm: FormGroup;
  loading = signal(true);
  submitting = signal(false);
  error = signal('');

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private fb: FormBuilder,
    private servicesService: ServicesService,
    private ordersService: OrdersService,
    public authService: AuthService,
    private sanitizer: DomSanitizer
  ) {
    this.orderForm = this.fb.group({
      targetUrl: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
      quantity: [1, [Validators.required, Validators.min(1)]],
      notes: ['']
    });
  }

  ngOnInit(): void {
    // Subscribe để nhận params khi route thay đổi (không chỉ snapshot)
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      const id = params.get('id');
      
      // Debug: Log params nhận được
      console.log('Service Detail - Route params:', { id, slug });
      console.log('Current route:', this.router.url);
      
      // Ưu tiên dùng ID endpoint mới
      if (id) {
        const serviceId = +id;
        console.log('Loading service by ID:', serviceId);
        this.loadServiceDetailById(serviceId);
      } else if (slug) {
        // ✅ FIX: Kiểm tra nếu slug có format "service-{id}"
        const serviceIdMatch = slug.match(/^service-(\d+)$/);
        if (serviceIdMatch) {
          // Slug có format service-{id} → parse ID và dùng endpoint /id/{id}
          const serviceId = +serviceIdMatch[1];
          console.log('Detected service-{id} format, parsing ID:', serviceId);
          this.loadServiceDetailById(serviceId);
        } else {
          // Slug thông thường → dùng endpoint /{slug}
          console.log('Loading service by slug:', slug);
          this.loadServiceBySlug(slug);
        }
      } else {
        console.error('No id or slug found in route params');
        this.error.set('Không tìm thấy thông tin dịch vụ');
        this.loading.set(false);
      }
    });
  }

  loadServiceDetailById(id: number): void {
    console.log('loadServiceDetailById called with id:', id);
    this.loading.set(true);
    this.error.set('');
    this.servicesService.getServiceDetailById(id).subscribe({
      next: (response: any) => {
        // Debug log (có thể xóa sau khi test xong)
        console.log('Response received:', response);
        console.log('Response type:', typeof response);
        console.log('Response keys:', response ? Object.keys(response) : 'null');
        console.log('Has service property:', response?.service ? 'YES' : 'NO');
        console.log('Has id property:', response?.id !== undefined ? 'YES' : 'NO');

        // ✅ FIX: Kiểm tra nếu response là error object
        if (isErrorResponse(response)) {
          console.error('Server returned error response:', response);
          this.error.set(response.message || 'Đã xảy ra lỗi server');
          this.loading.set(false);
          return;
        }

        // ✅ FIX: Xử lý cả 2 trường hợp: response đã map (có service) hoặc flat structure (chưa map)
        let finalResponse: ServiceDetailResponse;

        if (response.service) {
          // Response đã được map - dùng trực tiếp
          finalResponse = response;
        } else if (response.id && response.name) {
          // Response là flat structure - map ngay trong component
          console.log('Mapping flat response to nested structure in component');
          
          const serviceDetail: ServiceDetail = {
            id: response.id,
            name: response.name,
            description: response.description ?? 'Không có mô tả',
            basePrice: response.basePrice ?? 0,
            unit: response.unit ?? 'đ',
            minQuantity: response.minQuantity ?? 1,
            maxQuantity: response.maxQuantity ?? null,
            server: response.server ?? null,
            slug: response.slug ?? null,
            videoUrl: response.videoUrl ?? undefined,
            category: response.category ?? { 
              id: 0, 
              name: 'Chưa phân loại', 
              displayOrder: 0 
            },
            prices: response.prices ?? []
          };

          const defaultContent = {
            title: response.title ?? response.name ?? 'Dịch vụ',
            videoUrl: response.videoUrl ?? '',
            sections: response.content?.sections ?? [],
            contactInfo: response.content?.contactInfo ?? {
              website: 'like68.vn',
              email: 'like68vn@gmail.com',
              fanpage: 'fb.com/like68.vn',
              address: '70 Lữ Gia, P5, Q11, Hồ Chí Minh, Ho Chi Minh City 700000, Vietnam'
            }
          };

          finalResponse = {
            id: response.id,
            name: response.name,
            title: response.title,
            service: serviceDetail,
            relatedServices: response.relatedServices ?? [],
            content: response.content ?? defaultContent
          };
        } else {
          // Response không hợp lệ
          console.error('Invalid response format:', response);
          this.error.set('Dữ liệu dịch vụ không hợp lệ. Vui lòng thử lại.');
          this.loading.set(false);
          return;
        }

        // Validate final response
        if (!finalResponse.service || typeof finalResponse.service.id !== 'number' || !finalResponse.service.name) {
          console.error('Invalid final response:', finalResponse);
          this.error.set('Dữ liệu dịch vụ không hợp lệ. Vui lòng thử lại.');
          this.loading.set(false);
          return;
        }

        // ✅ FIX: Đảm bảo các nested objects có default values
        // Set default cho content nếu null/undefined
        if (!finalResponse.content) {
          finalResponse.content = {
            title: finalResponse.title || finalResponse.service.name || 'Dịch vụ',
            videoUrl: finalResponse.service.videoUrl || '',
            sections: [],
            contactInfo: {
              website: 'like68.vn',
              email: 'like68vn@gmail.com',
              fanpage: 'fb.com/like68.vn',
              address: '70 Lữ Gia, P5, Q11, Hồ Chí Minh, Ho Chi Minh City 700000, Vietnam'
            }
          };
        }

        // Đảm bảo content.sections là array
        if (!Array.isArray(finalResponse.content.sections)) {
          finalResponse.content.sections = [];
        }

        // Đảm bảo content.contactInfo có đầy đủ fields
        if (!finalResponse.content.contactInfo) {
          finalResponse.content.contactInfo = {
            website: 'like68.vn',
            email: 'like68vn@gmail.com',
            fanpage: 'fb.com/like68.vn',
            address: '70 Lữ Gia, P5, Q11, Hồ Chí Minh, Ho Chi Minh City 700000, Vietnam'
          };
        }

        // Đảm bảo relatedServices là array
        if (!Array.isArray(finalResponse.relatedServices)) {
          finalResponse.relatedServices = [];
        }

        // Response hợp lệ - gán vào serviceDetail
        this.serviceDetail.set(finalResponse);
        this.orderForm.patchValue({
          quantity: finalResponse.service?.minQuantity || 1
        });
        this.loading.set(false);
        this.error.set('');
      },
      error: (err: HttpErrorResponse | Error) => {
        console.error('Error loading service:', err);
        this.loading.set(false);
        
        // Xử lý HttpErrorResponse
        if (err instanceof HttpErrorResponse) {
          // Kiểm tra error body có phải là ErrorResponse không
          if (err.error && isErrorResponse(err.error)) {
            this.error.set(err.error.message || 'Đã xảy ra lỗi server');
          } else if (err.status === 404) {
            this.error.set('Dịch vụ không tồn tại hoặc đã bị xóa.');
          } else if (err.status === 500) {
            this.error.set(
              err.error?.message || 
              'Đã xảy ra lỗi server. Vui lòng thử lại sau hoặc liên hệ admin.'
            );
            console.error('Server error details:', err.error);
          } else if (err.status === 400) {
            this.error.set('Yêu cầu không hợp lệ. Vui lòng kiểm tra lại.');
          } else {
            this.error.set(
              err.error?.message || 
              'Không thể tải thông tin dịch vụ. Vui lòng thử lại.'
            );
          }
        } else {
          // Xử lý Error object (từ throwError trong service)
          this.error.set(err.message || 'Không thể tải thông tin dịch vụ. Vui lòng thử lại.');
        }
      }
    });
  }

  loadServiceBySlug(slug: string): void {
    this.loading.set(true);
    this.error.set('');
    this.servicesService.getServiceBySlug(slug).subscribe({
      next: (response: any) => {
        // Debug log (có thể xóa sau khi test xong)
        console.log('Response received:', response);
        console.log('Response type:', typeof response);
        console.log('Response keys:', response ? Object.keys(response) : 'null');
        console.log('Has service property:', response?.service ? 'YES' : 'NO');
        console.log('Has id property:', response?.id !== undefined ? 'YES' : 'NO');

        // ✅ FIX: Kiểm tra nếu response là error object
        if (isErrorResponse(response)) {
          console.error('Server returned error response:', response);
          this.error.set(response.message || 'Đã xảy ra lỗi server');
          this.loading.set(false);
          return;
        }

        // ✅ FIX: Xử lý cả 2 trường hợp: response đã map (có service) hoặc flat structure (chưa map)
        let finalResponse: ServiceDetailResponse;

        if (response.service) {
          // Response đã được map - dùng trực tiếp
          finalResponse = response;
        } else if (response.id && response.name) {
          // Response là flat structure - map ngay trong component
          console.log('Mapping flat response to nested structure in component');
          
          const serviceDetail: ServiceDetail = {
            id: response.id,
            name: response.name,
            description: response.description ?? 'Không có mô tả',
            basePrice: response.basePrice ?? 0,
            unit: response.unit ?? 'đ',
            minQuantity: response.minQuantity ?? 1,
            maxQuantity: response.maxQuantity ?? null,
            server: response.server ?? null,
            slug: response.slug ?? null,
            videoUrl: response.videoUrl ?? undefined,
            category: response.category ?? { 
              id: 0, 
              name: 'Chưa phân loại', 
              displayOrder: 0 
            },
            prices: response.prices ?? []
          };

          const defaultContent = {
            title: response.title ?? response.name ?? 'Dịch vụ',
            videoUrl: response.videoUrl ?? '',
            sections: response.content?.sections ?? [],
            contactInfo: response.content?.contactInfo ?? {
              website: 'like68.vn',
              email: 'like68vn@gmail.com',
              fanpage: 'fb.com/like68.vn',
              address: '70 Lữ Gia, P5, Q11, Hồ Chí Minh, Ho Chi Minh City 700000, Vietnam'
            }
          };

          finalResponse = {
            id: response.id,
            name: response.name,
            title: response.title,
            service: serviceDetail,
            relatedServices: response.relatedServices ?? [],
            content: response.content ?? defaultContent
          };
        } else {
          // Response không hợp lệ
          console.error('Invalid response format:', response);
          this.error.set('Dữ liệu dịch vụ không hợp lệ. Vui lòng thử lại.');
          this.loading.set(false);
          return;
        }

        // Validate final response
        if (!finalResponse.service || typeof finalResponse.service.id !== 'number' || !finalResponse.service.name) {
          console.error('Invalid final response:', finalResponse);
          this.error.set('Dữ liệu dịch vụ không hợp lệ. Vui lòng thử lại.');
          this.loading.set(false);
          return;
        }

        // ✅ FIX: Đảm bảo các nested objects có default values
        // Set default cho content nếu null/undefined
        if (!finalResponse.content) {
          finalResponse.content = {
            title: finalResponse.title || finalResponse.service.name || 'Dịch vụ',
            videoUrl: finalResponse.service.videoUrl || '',
            sections: [],
            contactInfo: {
              website: 'like68.vn',
              email: 'like68vn@gmail.com',
              fanpage: 'fb.com/like68.vn',
              address: '70 Lữ Gia, P5, Q11, Hồ Chí Minh, Ho Chi Minh City 700000, Vietnam'
            }
          };
        }

        // Đảm bảo content.sections là array
        if (!Array.isArray(finalResponse.content.sections)) {
          finalResponse.content.sections = [];
        }

        // Đảm bảo content.contactInfo có đầy đủ fields
        if (!finalResponse.content.contactInfo) {
          finalResponse.content.contactInfo = {
            website: 'like68.vn',
            email: 'like68vn@gmail.com',
            fanpage: 'fb.com/like68.vn',
            address: '70 Lữ Gia, P5, Q11, Hồ Chí Minh, Ho Chi Minh City 700000, Vietnam'
          };
        }

        // Đảm bảo relatedServices là array
        if (!Array.isArray(finalResponse.relatedServices)) {
          finalResponse.relatedServices = [];
        }

        // Response hợp lệ - gán vào serviceDetail
        this.serviceDetail.set(finalResponse);
        this.orderForm.patchValue({
          quantity: finalResponse.service?.minQuantity || 1
        });
        this.loading.set(false);
        this.error.set('');
      },
      error: (err: HttpErrorResponse | Error) => {
        console.error('Error loading service:', err);
        this.loading.set(false);
        
        // Xử lý HttpErrorResponse
        if (err instanceof HttpErrorResponse) {
          // Kiểm tra error body có phải là ErrorResponse không
          if (err.error && isErrorResponse(err.error)) {
            this.error.set(err.error.message || 'Đã xảy ra lỗi server');
          } else if (err.status === 404) {
            this.error.set('Dịch vụ không tồn tại hoặc đã bị xóa.');
          } else if (err.status === 500) {
            this.error.set(
              err.error?.message || 
              'Đã xảy ra lỗi server. Vui lòng thử lại sau hoặc liên hệ admin.'
            );
            console.error('Server error details:', err.error);
          } else if (err.status === 400) {
            this.error.set('Yêu cầu không hợp lệ. Vui lòng kiểm tra lại.');
          } else {
            this.error.set(
              err.error?.message || 
              'Không thể tải thông tin dịch vụ. Vui lòng thử lại.'
            );
          }
        } else {
          // Xử lý Error object (từ throwError trong service)
          this.error.set(err.message || 'Không thể tải thông tin dịch vụ. Vui lòng thử lại.');
        }
      }
    });
  }

  retry(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    const id = this.route.snapshot.paramMap.get('id');
    
    if (id) {
      this.loadServiceDetailById(+id);
    } else if (slug) {
      this.loadServiceBySlug(slug);
    }
  }

  onSubmit(): void {
    if (this.orderForm.valid && this.serviceDetail()) {
      this.submitting.set(true);
      this.error.set('');
      this.ordersService.createOrder({
        serviceId: this.serviceDetail()!.service.id,
        targetUrl: this.orderForm.value.targetUrl,
        quantity: this.orderForm.value.quantity,
        notes: this.orderForm.value.notes
      }).subscribe({
        next: (order) => {
          this.router.navigate(['/orders', order.id]);
        },
        error: (err) => {
          this.error.set(err.error?.message || 'Tạo đơn hàng thất bại. Vui lòng thử lại.');
          this.submitting.set(false);
        }
      });
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
  }

  calculateTotal(): number {
    const quantity = this.orderForm.get('quantity')?.value || 0;
    const unitPrice = this.serviceDetail()?.service.basePrice || 0;
    return quantity * unitPrice;
  }

  getYouTubeEmbedUrl(videoUrl: string): SafeResourceUrl | null {
    if (!videoUrl) return null;
    const videoId = this.extractYouTubeId(videoUrl);
    if (!videoId) return null;
    const embedUrl = `https://www.youtube.com/embed/${videoId}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
  }

  private extractYouTubeId(url: string): string | null {
    if (!url) return null;
    
    // Xử lý format youtu.be/VIDEO_ID
    if (url.includes('youtu.be/')) {
      const parts = url.split('youtu.be/');
      if (parts.length > 1) {
        const videoId = parts[1].split('?')[0].split('&')[0];
        return videoId.length === 11 ? videoId : null;
      }
    }
    
    // Xử lý format youtube.com/watch?v=VIDEO_ID
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2] && match[2].length === 11) ? match[2] : null;
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString('vi-VN');
  }
}
