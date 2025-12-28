// Admin Service Models
export interface AdminService {
  id: number;
  name: string;
  description?: string;
  basePrice: number;
  unit: string;
  minQuantity: number;
  maxQuantity: number | null;
  isActive: boolean;
  displayOrder: number;
  server: string | null;
  videoUrl: string | null;
  slug: string | null;
  detailContent: string | null;
  createdAt: string;
  serviceCategoryId?: number;
  category: {
    id: number;
    name: string;
  };
  prices: AdminPrice[];
}

export interface AdminPrice {
  id?: number;  // 0 hoặc undefined = price mới, > 0 = update existing price
  userLevel: number;
  pricePerUnit: number;
}

export interface CreateServiceRequest {
  serviceCategoryId: number;
  name: string;
  description?: string;
  basePrice: number;
  unit: string;
  minQuantity: number;
  maxQuantity?: number | null;
  isActive?: boolean;
  displayOrder?: number;
  server?: string | null;
  videoUrl?: string | null;
  slug?: string | null;
  detailContent?: string | null;
  prices?: AdminPrice[];
}

export interface UpdateServiceRequest {
  serviceCategoryId?: number;
  name?: string;
  description?: string;
  basePrice?: number;
  unit?: string;
  minQuantity?: number;
  maxQuantity?: number | null;
  isActive?: boolean;
  displayOrder?: number;
  server?: string | null;
  videoUrl?: string | null;
  slug?: string | null;
  detailContent?: string | null;
  prices?: Array<{
    id: number;  // 0 nếu là price mới, > 0 nếu update existing
    userLevel?: number;
    pricePerUnit?: number;
  }>;
}

// Admin Category Models
export interface AdminCategory {
  id: number;
  name: string;
  description?: string;
  displayOrder: number;
  isActive: boolean;
  serviceCount?: number;
  services?: Array<{
    id: number;
    name: string;
    isActive: boolean;
  }>;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  displayOrder?: number;
  isActive?: boolean;
}

// Admin Revenue Models
export interface RevenueSummary {
  period: {
    startDate: string;
    endDate: string;
  };
  revenue: {
    totalRevenue: number;
    totalDeposits: number;
    totalOrders: number;
    completedOrders: number;
    pendingOrders: number;
  };
  users: {
    total: number;
    newUsers: number;
  };
}

export interface DailyRevenue {
  date: string;
  revenue: number;
  orderCount: number;
}

export interface ServiceRevenue {
  serviceId: number;
  serviceName: string;
  categoryName: string;
  revenue: number;
  orderCount: number;
  totalQuantity: number;
}

export interface CategoryRevenue {
  categoryId: number;
  categoryName: string;
  revenue: number;
  orderCount: number;
  totalQuantity: number;
}

export interface AdminOrder {
  id: number;
  userId: string;
  userEmail: string;
  userName: string;
  serviceId: number;
  serviceName: string;
  categoryName: string;
  targetUrl: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: string;
  orderId?: string;
  notes?: string;
  createdAt: string;
  completedAt?: string;
}

export interface OrdersResponse {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  data: AdminOrder[];
}

export interface AdminDashboard {
  revenue: {
    today: number;
    thisMonth: number;
    lastMonth: number;
    growth: number;
  };
  orders: {
    today: number;
    thisMonth: number;
    pending: number;
  };
  users: {
    total: number;
    newThisMonth: number;
  };
}

// Import Models
export interface ImportResponse {
  success: boolean;
  message: string;
  successCount?: number;
  errors?: string[];
}

// Update Script Models
export interface UpdateSlugResponse {
  success: boolean;
  message: string;
  updatedCount: number;
  totalServices?: number;
  services?: Array<{
    id: number;
    name: string;
    slug: string;
    videoUrl?: string;
  }>;
}

export interface PowerShellScriptRequest {
  scriptName: string;
}

export interface PowerShellScriptResponse {
  success: boolean;
  exitCode: number;
  output: string;
  error: string;
}
