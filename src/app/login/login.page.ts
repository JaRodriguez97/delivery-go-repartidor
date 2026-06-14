import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, IonContent, ReactiveFormsModule],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor(
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService
  ) {
    this.route.queryParamMap.subscribe((params) => {
      if (params.get('sessionExpired') === '1') {
        this.errorMessage.set('Sesion finalizada. Inicia sesion nuevamente.');
      }
    });
  }

  submit(): void {
    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue();
    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.authService
      .login({
        email: payload.email ?? '',
        password: payload.password ?? '',
      })
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.router.navigateByUrl('/dashboard', { replaceUrl: true });
        },
        error: (error) => {
          this.isSubmitting.set(false);
          const apiCode = error?.error?.code;
          if (apiCode === 'ACCOUNT_PENDING') {
            this.errorMessage.set(
              'Tu cuenta esta en proceso de verificacion. Por favor aguarda la aprobacion del administrador.'
            );
            return;
          }

          this.errorMessage.set(
            'No se pudo iniciar sesion. Verifica tus credenciales.'
          );
        },
      });
  }

  goOtp(): void {
    this.router.navigateByUrl('/otp-verification');
  }

  goToRegistration(): void {
    this.authService.setOnboardingCompleted(false);
    this.router.navigateByUrl('/onboarding');
  }
}
