export interface User {
  id: string;
  email: string;
  name?: string;
  role?: "customer" | "admin";
}

export interface AuthResponse {
  id: string;
  email: string;
  name?: string;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  name: string;
  email: string;
  password: string;
}

