import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-otp-verification',
  standalone: true,
  imports: [CommonModule, IonContent, ReactiveFormsModule],
  templateUrl: './otp-verification.page.html',
  styleUrls: ['./otp-verification.page.scss'],
})
export class OtpVerificationPage {
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.formBuilder.group({
    identifier: ['', [Validators.required]],
    d1: ['', [Validators.required, Validators.pattern(/[0-9]/)]],
    d2: ['', [Validators.required, Validators.pattern(/[0-9]/)]],
    d3: ['', [Validators.required, Validators.pattern(/[0-9]/)]],
    d4: ['', [Validators.required, Validators.pattern(/[0-9]/)]],
    d5: ['', [Validators.required, Validators.pattern(/[0-9]/)]],
    d6: ['', [Validators.required, Validators.pattern(/[0-9]/)]],
  });

  constructor(
    private readonly router: Router,
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService
  ) {}

  backToLogin(): void {
    this.router.navigateByUrl('/login');
  }

  verify(): void {
    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue();
    const code = `${payload.d1}${payload.d2}${payload.d3}${payload.d4}${payload.d5}${payload.d6}`;

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.authService
      .verifyOtp({
        identifier: payload.identifier ?? '',
        code,
      })
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.router.navigateByUrl('/dashboard', { replaceUrl: true });
        },
        error: () => {
          this.isSubmitting.set(false);
          this.errorMessage.set('Codigo invalido o expirado.');
        },
      });
  }
}
