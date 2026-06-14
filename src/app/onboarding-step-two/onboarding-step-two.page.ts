import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { OnboardingStateService } from '../core/services/onboarding-state.service';

@Component({
  selector: 'app-onboarding-step-two',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './onboarding-step-two.page.html',
  styleUrls: ['./onboarding-step-two.page.scss'],
})
export class OnboardingStepTwoPage {
  readonly idFileName = signal('');
  readonly licenseFileName = signal('');
  readonly selfieReady = signal(false);
  readonly usesBicycle = signal(false);

  private idFile?: File;
  private licenseFile?: File;
  private selfieFile?: File;

  readonly form = this.formBuilder.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    documentId: ['', [Validators.required, Validators.minLength(6)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    // workZone: ['Cali - Zona Urbana', Validators.required],
  });

  readonly canContinue = computed(() => {
    const hasIdFile = Boolean(this.idFile);
    const hasLicenseFile = Boolean(this.licenseFile);
    const isLicenseReady = this.usesBicycle() || hasLicenseFile;

    return (
      this.form.valid && hasIdFile && isLicenseReady && Boolean(this.selfieFile)
    );
  });

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly router: Router,
    private readonly onboardingStateService: OnboardingStateService
  ) {}

  ngOnInit(): void {
    const storedPersonalData = this.onboardingStateService.personalData();
    if (storedPersonalData) {
      const cleanPhone = storedPersonalData.phone.replace(/^\+57/, '');
      this.form.patchValue({
        fullName: storedPersonalData.fullName,
        documentId: storedPersonalData.documentId,
        phone: cleanPhone,
        email: storedPersonalData.email,
        password: storedPersonalData.password,
      });
      this.usesBicycle.set(storedPersonalData.usesBicycle);
    }

    const files = this.onboardingStateService.files();
    if (files.idFile) {
      this.idFile = files.idFile;
      this.idFileName.set(files.idFile.name);
    }

    if (files.licenseFile) {
      this.licenseFile = files.licenseFile;
      this.licenseFileName.set(files.licenseFile.name);
    }

    if (files.selfieFile) {
      this.selfieFile = files.selfieFile;
      this.selfieReady.set(true);
    }

    this.form.valueChanges.subscribe(() => {
      this.persistCurrentStepData();
    });
  }

  toggleBicycleMode(): void {
    const next = !this.usesBicycle();
    this.usesBicycle.set(next);

    if (next) {
      this.licenseFile = undefined;
      this.licenseFileName.set('');
      this.onboardingStateService.setFile('licenseFile', undefined);
    }

    this.persistCurrentStepData();
  }

  selectIdFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.idFile = file;
    this.idFileName.set(file?.name ?? '');
    this.onboardingStateService.setFile('idFile', file);
  }

  selectLicenseFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.licenseFile = file;
    this.licenseFileName.set(file?.name ?? '');
    this.onboardingStateService.setFile('licenseFile', file);
  }

  markSelfieAsReady(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.selfieFile = file;
    this.selfieReady.set(Boolean(file));
    this.onboardingStateService.setFile('selfieFile', file);
  }

  goBack(): void {
    this.router.navigateByUrl('/onboarding');
  }

  continueRegistration(): void {
    if (!this.canContinue() || !this.idFile || !this.selfieFile) {
      this.form.markAllAsTouched();
      return;
    }

    this.onboardingStateService.setPersonalData({
      fullName: this.form.controls.fullName.value ?? '',
      documentId: this.form.controls.documentId.value ?? '',
      phone: `+57${this.form.controls.phone.value ?? ''}`,
      email: this.form.controls.email.value ?? '',
      password: this.form.controls.password.value ?? '',
      // workZone: this.form.controls.workZone.value ?? 'Cali - Zona Urbana',
      usesBicycle: this.usesBicycle(),
    });

    this.onboardingStateService.setFile('idFile', this.idFile);
    this.onboardingStateService.setFile('licenseFile', this.licenseFile);
    this.onboardingStateService.setFile('selfieFile', this.selfieFile);

    this.router.navigateByUrl('/onboarding/vehicle-info-verification', {
      replaceUrl: true,
    });
  }

  private persistCurrentStepData(): void {
    this.onboardingStateService.setPersonalData({
      fullName: this.form.controls.fullName.value ?? '',
      documentId: this.form.controls.documentId.value ?? '',
      phone: `+57${this.form.controls.phone.value ?? ''}`,
      email: this.form.controls.email.value ?? '',
      password: this.form.controls.password.value ?? '',
      usesBicycle: this.usesBicycle(),
    });
  }
}
