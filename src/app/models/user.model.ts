export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  balance: number;
  userLevel: number;
  totalDeposit?: number;
  createdAt?: string;
  roles?: string[]; // Array of roles: ["Manager"], ["Admin"], ["Admin", "Manager"], or []
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

