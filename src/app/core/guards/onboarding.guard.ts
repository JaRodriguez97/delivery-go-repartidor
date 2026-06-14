import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const onboardingGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const completed = authService.onboardingCompleted();
  const authenticated = authService.isAuthenticated();
  const currentPath = route.routeConfig?.path;
  const isOnboardingFlowRoute =
    currentPath === 'onboarding' ||
    currentPath === 'onboarding/personal-info-docs' ||
    currentPath === 'onboarding/vehicle-info-verification' ||
    currentPath === 'onboarding/complete';

  if (authenticated) {
    return router.createUrlTree(['/dashboard']);
  }

  if (isOnboardingFlowRoute) {
    return completed ? router.createUrlTree(['/login']) : true;
  }

  return completed ? true : router.createUrlTree(['/onboarding']);
};

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const completed = authService.onboardingCompleted();
  const authenticated = authService.isAuthenticated();

  // Si ya tiene sesión válida, debe poder entrar al flujo autenticado.
  if (authenticated) {
    return true;
  }

  if (!completed) {
    return router.createUrlTree(['/onboarding']);
  }

  return router.createUrlTree(['/login']);
};

export const authEntryGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const authenticated = authService.isAuthenticated();
  const currentPath = route.routeConfig?.path;

  // Permite que un repartidor existente entre a login desde onboarding.
  if (currentPath === 'login') {
    return authenticated ? router.createUrlTree(['/dashboard']) : true;
  }

  // OTP solo debe usarse dentro del flujo de autenticación ya iniciado.
  if (currentPath === 'otp-verification') {
    return authenticated ? router.createUrlTree(['/dashboard']) : true;
  }

  return true;
};
