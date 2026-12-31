export interface RegisterRequest {
  fullName: string;
  email: string;
  mobileNumber: string;
  department: string;
  role: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterResponse {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  department: string;
  role: string;
  createdAt: string;
  message: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  fullName: string;
  email: string;
  department: string;
  role: string;
  token?: string | null;
  message: string;
}

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  department: string;
  role: string;
}

export interface RoleOption {
  value: string;
  label: string;
}

export interface RegistrationOptions {
  departments: string[];
  roles: RoleOption[];
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}
