import { Component, computed, signal } from '@angular/core';
import { Router } from '@angular/router';

const ONBOARDING_STORAGE_KEY = 'onboarding_complete';
const ONBOARDING_STEP_ONE_KEY = 'onboarding_step_1_complete';
const ONBOARDING_CHECKS_KEY = 'rider_onboarding_checks';

type OnboardingChecks = {
  personalData: boolean;
  identityDocument: boolean;
  motorcycleInfo: boolean;
  vehicleDocuments: boolean;
  photoVerification: boolean;
};

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [],
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
})
export class OnboardingPage {
  readonly checks = signal<OnboardingChecks>(this.readStoredChecks());

  readonly canStartRegistration = computed(() => {
    const current = this.checks();
    return (
      current.personalData &&
      current.identityDocument &&
      current.motorcycleInfo &&
      current.vehicleDocuments &&
      current.photoVerification
    );
  });

  constructor(private readonly router: Router) {}

  toggleCheck(
    key:
      | 'personalData'
      | 'identityDocument'
      | 'motorcycleInfo'
      | 'vehicleDocuments'
      | 'photoVerification'
  ): void {
    const next = {
      ...this.checks(),
      [key]: !this.checks()[key],
    };
    this.checks.set(next);

    if (typeof window !== 'undefined') {
      localStorage.setItem(ONBOARDING_CHECKS_KEY, JSON.stringify(next));
    }
  }

  private readStoredChecks(): OnboardingChecks {
    const fallback: OnboardingChecks = {
      personalData: false,
      identityDocument: false,
      motorcycleInfo: false,
      vehicleDocuments: false,
      photoVerification: false,
    };

    if (typeof window === 'undefined') {
      return fallback;
    }

    const raw = localStorage.getItem(ONBOARDING_CHECKS_KEY);
    if (!raw) {
      return fallback;
    }

    try {
      return {
        ...fallback,
        ...(JSON.parse(raw) as Partial<OnboardingChecks>),
      };
    } catch {
      return fallback;
    }
  }

  completeStepOne(): void {
    if (!this.canStartRegistration()) {
      return;
    }

    if (typeof window !== 'undefined') {
      localStorage.removeItem(ONBOARDING_STORAGE_KEY);
      localStorage.setItem(ONBOARDING_STEP_ONE_KEY, 'true');
      localStorage.setItem(
        ONBOARDING_CHECKS_KEY,
        JSON.stringify(this.checks())
      );
    }

    this.router.navigateByUrl('/onboarding/personal-info-docs', {
      replaceUrl: true,
    });
  }

  goToLogin(): void {
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
