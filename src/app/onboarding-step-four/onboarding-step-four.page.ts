import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-onboarding-step-four',
  standalone: true,
  imports: [IonContent],
  templateUrl: './onboarding-step-four.page.html',
  styleUrls: ['./onboarding-step-four.page.scss'],
})
export class OnboardingStepFourPage {
  constructor(
    private readonly router: Router,
    private readonly authService: AuthService
  ) {}

  goToLogin(): void {
    this.authService.setOnboardingCompleted(true);

    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
