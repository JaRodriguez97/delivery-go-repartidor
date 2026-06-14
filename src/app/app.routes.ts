import { Routes } from '@angular/router';
import {
  authEntryGuard,
  authGuard,
  onboardingGuard,
} from './core/guards/onboarding.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'onboarding',
  },
  {
    path: 'onboarding',
    canActivate: [onboardingGuard],
    loadComponent: () =>
      import('./onboarding/onboarding.page').then((m) => m.OnboardingPage),
  },
  {
    path: 'onboarding/personal-info-docs',
    canActivate: [onboardingGuard],
    loadComponent: () =>
      import('./onboarding-step-two/onboarding-step-two.page').then(
        (m) => m.OnboardingStepTwoPage
      ),
  },
  {
    path: 'onboarding/vehicle-info-verification',
    canActivate: [onboardingGuard],
    loadComponent: () =>
      import('./onboarding-step-three/onboarding-step-three.page').then(
        (m) => m.OnboardingStepThreePage
      ),
  },
  {
    path: 'onboarding/complete',
    canActivate: [onboardingGuard],
    loadComponent: () =>
      import('./onboarding-step-four/onboarding-step-four.page').then(
        (m) => m.OnboardingStepFourPage
      ),
  },
  {
    path: 'login',
    canActivate: [authEntryGuard],
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'otp-verification',
    canActivate: [authEntryGuard],
    loadComponent: () =>
      import('./otp-verification/otp-verification.page').then(
        (m) => m.OtpVerificationPage
      ),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  {
    path: 'history',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./order-history/order-history.page').then(
        (m) => m.OrderHistoryPage
      ),
  },
  {
    path: 'earnings',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./earnings/earnings.page').then((m) => m.EarningsPage),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./driver-profile/driver-profile.page').then(
        (m) => m.DriverProfilePage
      ),
  },
  {
    path: 'incoming-order',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./incoming-order/incoming-order.page').then(
        (m) => m.IncomingOrderPage
      ),
  },
  {
    path: 'active-order',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./active-order/active-order.page').then((m) => m.ActiveOrderPage),
  },
  {
    path: 'delivery-summary',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./delivery-summary/delivery-summary.page').then(
        (m) => m.DeliverySummaryPage
      ),
  },
  {
    path: 'support-confirmation',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./support-confirmation/support-confirmation.page').then(
        (m) => m.SupportConfirmationPage
      ),
  },
  {
    path: '**',
    redirectTo: 'onboarding',
  },
];
