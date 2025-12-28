export interface ServiceCategory {
  id: number;
  name: string;
  description?: string;
  displayOrder: number;
}

export interface Service {
  id: number;
  name: string;
  title?: string; // Title từ database để hiển thị trên home page
  description: string;
  basePrice: number;
  unit: string;
  minQuantity: number;
  maxQuantity: number | null;
  server: string | null;
  slug?: string | null;
  videoUrl?: string; // Video URL từ database
  category: ServiceCategory;
}

export interface ServicePrice {
  userLevel: number;
  pricePerUnit: number;
}

export interface ServiceDetail extends Service {
  prices: ServicePrice[];
}

export interface ServicePriceResponse {
  serviceId: number;
  serviceName: string;
  unitPrice: number;
  unit: string;
  userLevel: number;
}

export interface ContentSection {
  title: string;
  content: string;
}

export interface ContactInfo {
  website: string;
  email: string;
  fanpage: string;
  address: string;
}

export interface ServiceContent {
  title: string;
  sections: ContentSection[];
  videoUrl: string;
  contactInfo: ContactInfo;
}

export interface RelatedService {
  id: number;
  name: string;
  title?: string;
  basePrice: number;
  unit: string;
  slug?: string | null;
}

// Response format từ endpoint mới /Services/{id}/detail (flat structure)
export interface ServiceDetailFlatResponse {
  id: number;
  name: string;
  title: string;
  description: string;
  basePrice: number;
  unit: string;
  minQuantity: number;
  maxQuantity: number | null;
  server: string | null;
  slug: string | null;
  videoUrl: string | null;
  category: ServiceCategory;
  prices: ServicePrice[];
  content: ServiceContent;
  relatedServices: RelatedService[];
}

// Response format từ endpoint cũ /servicedetail/id/{id} (nested structure)
export interface ServiceDetailResponse {
  id?: number;
  name?: string;
  title?: string; // Title chính của dịch vụ
  service: ServiceDetail;
  relatedServices: RelatedService[];
  content: ServiceContent;
}

// Error Response interface
export interface ErrorResponse {
  message: string;
  error?: string;
  stackTrace?: string;
}

// Type guard functions để validate response
// ✅ FIX: Chỉ check các field bắt buộc ở root level, không check nested fields
export function isServiceDetailResponse(response: any): response is ServiceDetailResponse {
  // Chỉ validate các field bắt buộc ở root level
  // Không check nested fields vì có thể null/undefined và sẽ được set default sau
  return response &&
    typeof response === 'object' &&
    response.service &&
    typeof response.service.id === 'number' &&
    typeof response.service.name === 'string';
    // Đã bỏ: response.content && Array.isArray(response.content.sections)
    // Đã bỏ: Array.isArray(response.relatedServices)
    // Các field này sẽ được set default values nếu thiếu
}

export function isErrorResponse(response: any): response is ErrorResponse {
  return response &&
    typeof response === 'object' &&
    typeof response.message === 'string' &&
    !response.id &&
    !response.service;
}

// Type guard cho flat response (từ endpoint mới)
// ✅ FIX: Chỉ check các field bắt buộc ở root level
export function isServiceDetailFlatResponse(response: any): response is ServiceDetailFlatResponse {
  // Chỉ validate các field bắt buộc ở root level
  // Không check nested fields vì có thể null/undefined
  return response &&
    typeof response === 'object' &&
    typeof response.id === 'number' &&
    typeof response.name === 'string' &&
    typeof response.title === 'string';
    // Đã bỏ: response.category && typeof response.category.id === 'number'
    // Đã bỏ: response.content && Array.isArray(response.content.sections)
    // Các field này sẽ được set default values nếu thiếu
}

