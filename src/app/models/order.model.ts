export type OrderStatus = 'Pending' | 'Processing' | 'Completed' | 'Failed' | 'Cancelled';

export interface Order {
  id: number;
  targetUrl: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: OrderStatus;
  orderId?: string;
  createdAt?: string;
  completedAt?: string;
  notes?: string;
  service: {
    id: number;
    name: string;
    description?: string;
    category?: {
      id: number;
      name: string;
    };
  };
  balance?: number;
}

export interface CreateOrderRequest {
  serviceId: number;
  targetUrl: string;
  quantity: number;
  notes?: string;
}

export interface OrdersResponse {
  orders: Order[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

