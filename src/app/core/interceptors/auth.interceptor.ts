import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

const AUTH_PREFIX = '/auth';
const PUBLIC_ENDPOINTS = ['/settings/public-branding'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  const isAuthEndpoint = req.url.includes(AUTH_PREFIX);
  const isPublicEndpoint = PUBLIC_ENDPOINTS.some((endpoint) =>
    req.url.includes(endpoint)
  );

  if (isAuthEndpoint || isPublicEndpoint) {
    return next(req);
  }

  const token = authService.getToken();

  if (!token) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    })
  );
};
