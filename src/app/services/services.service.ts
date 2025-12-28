import { Injectable } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from './api.service';
import { 
  ServiceCategory, 
  Service, 
  ServiceDetail, 
  ServicePriceResponse,
  ServiceDetailResponse,
  ServiceDetailFlatResponse,
  ErrorResponse,
  isServiceDetailFlatResponse,
  isErrorResponse
} from '../models/service.model';

@Injectable({
  providedIn: 'root'
})
export class ServicesService {
  constructor(private api: ApiService) {}

  getCategories(): Observable<ServiceCategory[]> {
    return this.api.get<ServiceCategory[]>('/services/categories');
  }

  getServices(categoryId?: number): Observable<Service[]> {
    return this.api.get<Service[]>('/services', categoryId ? { categoryId } : {});
  }

  getServiceDetailById(id: number): Observable<ServiceDetailResponse> {
    // Sử dụng endpoint mới /Services/{id}/detail đã được sửa ở backend
    console.log('ServicesService.getServiceDetailById called with id:', id);
    console.log('API endpoint:', `/Services/${id}/detail`);
    
    return this.api.get<any>(`/Services/${id}/detail`).pipe(
      map((response) => {
        // Debug: Log response để kiểm tra
        console.log('Raw API response for service ID', id, ':', response);
        console.log('Response type:', typeof response);
        console.log('Response keys:', response ? Object.keys(response) : 'null');
        
        // Kiểm tra nếu response là error object
        if (isErrorResponse(response)) {
          console.error('Server returned error response:', response);
          throw new Error(response.message || 'Đã xảy ra lỗi server');
        }

        // Kiểm tra nếu response là null hoặc undefined
        if (!response) {
          console.error('Response is null or undefined');
          throw new Error('Response is null or undefined');
        }

        // ✅ FIX: Validation linh hoạt - chỉ check các field bắt buộc ở root level
        // Không check nested fields vì có thể null/undefined và sẽ được set default
        if (!response) {
          console.error('Response is null or undefined');
          throw new Error('Response is null or undefined');
        }

        // Check các field bắt buộc
        if (typeof response.id !== 'number') {
          console.error('Invalid response - id is not a number:', response.id, response);
          throw new Error('Dữ liệu dịch vụ không hợp lệ - thiếu id');
        }

        if (!response.name || typeof response.name !== 'string') {
          console.error('Invalid response - name is missing or invalid:', response.name, response);
          throw new Error('Dữ liệu dịch vụ không hợp lệ - thiếu name');
        }

        // Title có thể optional, nhưng nếu có thì phải là string
        if (response.title !== undefined && typeof response.title !== 'string') {
          console.warn('Response title is not a string, will use default:', response.title);
        }

        // Map từ flat structure sang nested structure mà component đang expect
        // Với default values cho các field có thể null/undefined
        const serviceDetail: ServiceDetail = {
          id: response.id ?? 0,
          name: response.name ?? 'Dịch vụ',
          description: response.description ?? 'Không có mô tả',
          basePrice: response.basePrice ?? 0,
          unit: response.unit ?? 'đ',
          minQuantity: response.minQuantity ?? 1,
          maxQuantity: response.maxQuantity ?? null,
          server: response.server ?? null,
          slug: response.slug ?? null,
          videoUrl: response.videoUrl ?? undefined, // Convert null to undefined
          category: response.category ?? { 
            id: 0, 
            name: 'Chưa phân loại', 
            displayOrder: 0 
          },
          prices: response.prices ?? []
        };

        // ✅ FIX: Đảm bảo content có đầy đủ structure với default values
        // Nếu response.content tồn tại nhưng thiếu fields, merge với default
        const defaultContent = {
          title: response.title ?? response.name ?? 'Dịch vụ',
          videoUrl: response.videoUrl ?? '',
          sections: [],
          contactInfo: {
            website: 'like68.vn',
            email: 'like68vn@gmail.com',
            fanpage: 'fb.com/like68.vn',
            address: '70 Lữ Gia, P5, Q11, Hồ Chí Minh, Ho Chi Minh City 700000, Vietnam'
          }
        };

        // Merge content từ response với default (ưu tiên response nếu có)
        const finalContent = response.content ? {
          title: response.content.title ?? response.title ?? response.name ?? 'Dịch vụ',
          videoUrl: response.content.videoUrl ?? response.videoUrl ?? '',
          sections: Array.isArray(response.content.sections) ? response.content.sections : [],
          contactInfo: response.content.contactInfo ? {
            website: response.content.contactInfo.website ?? 'like68.vn',
            email: response.content.contactInfo.email ?? 'like68vn@gmail.com',
            fanpage: response.content.contactInfo.fanpage ?? 'fb.com/like68.vn',
            address: response.content.contactInfo.address ?? '70 Lữ Gia, P5, Q11, Hồ Chí Minh, Ho Chi Minh City 700000, Vietnam'
          } : defaultContent.contactInfo
        } : defaultContent;

        // Đảm bảo relatedServices là array
        const relatedServices = Array.isArray(response.relatedServices) 
          ? response.relatedServices 
          : [];

        const mappedResponse: ServiceDetailResponse = {
          id: response.id,
          name: response.name,
          title: response.title ?? response.name,
          service: serviceDetail,
          relatedServices: relatedServices,
          content: finalContent
        };

        // ✅ Đảm bảo mapped response có đầy đủ structure
        if (!mappedResponse.service || !mappedResponse.service.id || !mappedResponse.service.name) {
          console.error('Mapped response is invalid:', mappedResponse);
          throw new Error('Lỗi khi map dữ liệu dịch vụ');
        }

        console.log('Mapped response:', mappedResponse);
        console.log('Mapped response has service:', !!mappedResponse.service);
        console.log('Service id:', mappedResponse.service.id);
        console.log('Service name:', mappedResponse.service.name);
        return mappedResponse;
      }),
      catchError((error) => {
        console.error('Error in getServiceDetailById:', error);
        return throwError(() => error);
      })
    );
  }

  getServiceBySlug(slug: string): Observable<ServiceDetailResponse> {
    return this.api.get<ServiceDetailResponse>(`/servicedetail/${slug}`);
  }

  getService(id: number): Observable<ServiceDetail> {
    return this.api.get<ServiceDetail>(`/services/${id}`);
  }

  getServicePrice(id: number): Observable<ServicePriceResponse> {
    return this.api.get<ServicePriceResponse>(`/services/${id}/price`);
  }
}

