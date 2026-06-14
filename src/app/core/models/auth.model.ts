export interface LoginRequest {
  email: string;
  password: string;
}

export interface OtpRequest {
  identifier: string;
}

export interface OtpVerifyRequest {
  identifier: string;
  code: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  role: 'ADMIN' | 'RESTAURANT' | 'RIDER';
  firstName?: string;
  lastName?: string;
}

export interface LoginResponse {
  token: string;
  user: CurrentUser;
}

export interface ApiMessageResponse {
  message: string;
}
