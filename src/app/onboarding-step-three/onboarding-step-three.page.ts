import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RiderService } from '../core/services/rider.service';
import {
  OnboardingStateService,
  OnboardingVehicleData,
} from '../core/services/onboarding-state.service';

@Component({
  selector: 'app-onboarding-step-three',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './onboarding-step-three.page.html',
  styleUrls: ['./onboarding-step-three.page.scss'],
})
export class OnboardingStepThreePage {
  readonly usesBicycle = signal(false);
  readonly isSubmitting = signal(false);
  readonly submitErrorMessage = signal('');

  readonly ownershipCardFile = signal('');
  readonly soatFile = signal('');
  readonly technicalReviewFile = signal('');
  readonly serialPhotoFile = signal('');

  readonly selfieWithMotorcycle = signal(false);
  readonly fullMotorcyclePhoto = signal(false);
  readonly licensePlatePhoto = signal(false);

  private ownershipCard?: File;
  private soat?: File;
  private technicalReview?: File;
  private selfieWithVehicle?: File;
  private fullVehiclePhoto?: File;
  private plateOrSerialPhoto?: File;

  readonly form = this.formBuilder.group({
    brand: ['', Validators.required],
    model: ['', Validators.required],
    plate: [''],
    serialNumber: [''],
    year: [
      '',
      [Validators.required, Validators.min(1990), Validators.max(2100)],
    ],
  });

  readonly canSubmit = () => {
    const plateOrSerialOk = this.usesBicycle()
      ? Boolean(this.form.controls.serialNumber.value)
      : Boolean(this.form.controls.plate.value);

    const requiredVehicleDocs = this.usesBicycle()
      ? true
      : Boolean(this.ownershipCard && this.soat && this.technicalReview);

    return (
      this.form.controls.brand.valid &&
      this.form.controls.model.valid &&
      this.form.controls.year.valid &&
      plateOrSerialOk &&
      requiredVehicleDocs &&
      Boolean(
        this.selfieWithVehicle &&
          this.fullVehiclePhoto &&
          this.plateOrSerialPhoto
      )
    );
  };

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly router: Router,
    private readonly onboardingStateService: OnboardingStateService,
    private readonly riderService: RiderService
  ) {}

  ngOnInit(): void {
    const personalData = this.onboardingStateService.personalData();
    if (!personalData) {
      this.router.navigateByUrl('/onboarding/personal-info-docs', {
        replaceUrl: true,
      });
      return;
    }

    this.usesBicycle.set(personalData.usesBicycle);

    const storedVehicleData = this.onboardingStateService.vehicleData();
    if (storedVehicleData) {
      this.form.patchValue({
        brand: storedVehicleData.brand,
        model: storedVehicleData.model,
        plate: storedVehicleData.plate,
        serialNumber: storedVehicleData.serialNumber,
        year: storedVehicleData.year,
      });
      this.ownershipCardFile.set(storedVehicleData.ownershipCardFileName);
      this.soatFile.set(storedVehicleData.soatFileName);
      this.technicalReviewFile.set(storedVehicleData.technicalReviewFileName);
      this.serialPhotoFile.set(storedVehicleData.plateOrSerialPhotoFileName);
      this.selfieWithMotorcycle.set(storedVehicleData.selfieWithVehicleReady);
      this.fullMotorcyclePhoto.set(storedVehicleData.fullVehiclePhotoReady);
      this.licensePlatePhoto.set(storedVehicleData.plateOrSerialPhotoReady);
    }

    const files = this.onboardingStateService.files();
    this.ownershipCard = files.ownershipCardFile;
    this.soat = files.soatFile;
    this.technicalReview = files.technicalReviewFile;
    this.selfieWithVehicle = files.selfieWithVehicleFile;
    this.fullVehiclePhoto = files.fullVehiclePhotoFile;
    this.plateOrSerialPhoto = files.plateOrSerialPhotoFile;

    if (this.ownershipCard) {
      this.ownershipCardFile.set(this.ownershipCard.name);
    }
    if (this.soat) {
      this.soatFile.set(this.soat.name);
    }
    if (this.technicalReview) {
      this.technicalReviewFile.set(this.technicalReview.name);
    }
    if (this.plateOrSerialPhoto) {
      this.serialPhotoFile.set(this.plateOrSerialPhoto.name);
    }
    if (this.selfieWithVehicle) {
      this.selfieWithMotorcycle.set(true);
    }
    if (this.fullVehiclePhoto) {
      this.fullMotorcyclePhoto.set(true);
    }
    if (this.plateOrSerialPhoto) {
      this.licensePlatePhoto.set(true);
    }

    this.form.valueChanges.subscribe(() => {
      this.persistVehicleStepData();
    });

    if (personalData.usesBicycle) {
      this.form.controls.plate.setValue('');
    } else {
      this.form.controls.serialNumber.setValue('');
    }
  }

  goBack(): void {
    this.router.navigateByUrl('/onboarding/personal-info-docs');
  }

  toggleBicycleMode(): void {
    const nextValue = !this.usesBicycle();
    this.usesBicycle.set(nextValue);

    const personalData = this.onboardingStateService.personalData();
    if (personalData) {
      this.onboardingStateService.setPersonalData({
        ...personalData,
        usesBicycle: nextValue,
      });
    }

    if (nextValue) {
      this.ownershipCardFile.set('');
      this.soatFile.set('');
      this.technicalReviewFile.set('');
      this.ownershipCard = undefined;
      this.soat = undefined;
      this.technicalReview = undefined;
      this.form.controls.plate.setValue('');
      this.onboardingStateService.setFile('ownershipCardFile', undefined);
      this.onboardingStateService.setFile('soatFile', undefined);
      this.onboardingStateService.setFile('technicalReviewFile', undefined);
    } else {
      this.form.controls.serialNumber.setValue('');
    }

    this.persistVehicleStepData();
  }

  onOwnershipCardSelected(event: Event): void {
    const file = this.getFile(event);
    this.ownershipCard = file;
    this.ownershipCardFile.set(file?.name ?? '');
    this.onboardingStateService.setFile('ownershipCardFile', file);
    this.persistVehicleStepData();
  }

  onSoatSelected(event: Event): void {
    const file = this.getFile(event);
    this.soat = file;
    this.soatFile.set(file?.name ?? '');
    this.onboardingStateService.setFile('soatFile', file);
    this.persistVehicleStepData();
  }

  onTechnicalReviewSelected(event: Event): void {
    const file = this.getFile(event);
    this.technicalReview = file;
    this.technicalReviewFile.set(file?.name ?? '');
    this.onboardingStateService.setFile('technicalReviewFile', file);
    this.persistVehicleStepData();
  }

  onSelfieWithVehicleSelected(event: Event): void {
    const file = this.getFile(event);
    this.selfieWithVehicle = file;
    this.selfieWithMotorcycle.set(Boolean(file));
    this.onboardingStateService.setFile('selfieWithVehicleFile', file);
    this.persistVehicleStepData();
  }

  onFullVehiclePhotoSelected(event: Event): void {
    const file = this.getFile(event);
    this.fullVehiclePhoto = file;
    this.fullMotorcyclePhoto.set(Boolean(file));
    this.onboardingStateService.setFile('fullVehiclePhotoFile', file);
    this.persistVehicleStepData();
  }

  onPlateOrSerialPhotoSelected(event: Event): void {
    const file = this.getFile(event);
    this.plateOrSerialPhoto = file;
    this.licensePlatePhoto.set(Boolean(file));
    this.serialPhotoFile.set(file?.name ?? '');
    this.onboardingStateService.setFile('plateOrSerialPhotoFile', file);
    this.persistVehicleStepData();
  }

  submitRequest(): void {
    this.submitErrorMessage.set('');

    if (!this.canSubmit() || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const personalData = this.onboardingStateService.personalData();
    const files = this.onboardingStateService.files();

    if (!personalData || !files.idFile || !files.selfieFile) {
      this.submitErrorMessage.set(
        'Faltan datos del paso anterior. Regresa y completa tu informacion personal y documentos.'
      );
      this.router.navigateByUrl('/onboarding/personal-info-docs', {
        replaceUrl: true,
      });
      return;
    }

    if (!this.usesBicycle() && !files.licenseFile) {
      this.submitErrorMessage.set(
        'Para moto debes adjuntar la licencia de conducir en el paso anterior.'
      );
      this.router.navigateByUrl('/onboarding/personal-info-docs', {
        replaceUrl: true,
      });
      return;
    }

    if (
      !this.selfieWithVehicle ||
      !this.fullVehiclePhoto ||
      !this.plateOrSerialPhoto
    ) {
      this.submitErrorMessage.set(
        'Debes adjuntar todas las fotos de evidencia antes de enviar la solicitud.'
      );
      return;
    }

    this.isSubmitting.set(true);

    const [firstName, ...lastNameParts] = personalData.fullName
      .trim()
      .split(' ');

    this.riderService
      .register({
        firstName: firstName || personalData.fullName,
        lastName: lastNameParts.join(' ') || 'N/A',
        documentId: personalData.documentId,
        phone: this.normalizePhoneWithCountryCode(personalData.phone),
        email: personalData.email,
        password: personalData.password,
        vehicleType: this.usesBicycle() ? 'BICYCLE' : 'MOTORCYCLE',
        brand: this.form.controls.brand.value ?? undefined,
        model: this.form.controls.model.value ?? undefined,
        plate: this.usesBicycle()
          ? undefined
          : this.form.controls.plate.value ?? undefined,
        serialNumber: this.usesBicycle()
          ? this.form.controls.serialNumber.value ?? undefined
          : undefined,
        year: Number(this.form.controls.year.value),
        usesBicycle: this.usesBicycle(),
        idFile: files.idFile,
        licenseFile: files.licenseFile,
        selfieFile: files.selfieFile,
        ownershipCardFile: this.usesBicycle() ? undefined : this.ownershipCard,
        soatFile: this.usesBicycle() ? undefined : this.soat,
        technicalReviewFile: this.usesBicycle()
          ? undefined
          : this.technicalReview,
        selfieWithVehicleFile: this.selfieWithVehicle,
        fullVehiclePhotoFile: this.fullVehiclePhoto,
        plateOrSerialPhotoFile: this.plateOrSerialPhoto,
      })
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.onboardingStateService.clear();
          this.router.navigateByUrl('/onboarding/complete', {
            replaceUrl: true,
          });
        },
        error: (error) => {
          this.isSubmitting.set(false);

          if (error?.status === 0) {
            this.submitErrorMessage.set(
              'No se pudo conectar con el servidor. Verifica que la API este encendida y que la URL configurada sea accesible desde el dispositivo.'
            );
            return;
          }

          const backendMessage =
            error?.error?.error ||
            error?.error?.message ||
            'No pudimos enviar tu solicitud. Intenta nuevamente en unos segundos.';
          this.submitErrorMessage.set(backendMessage);
        },
      });
  }

  private persistVehicleStepData(): void {
    const data: OnboardingVehicleData = {
      brand: this.form.controls.brand.value ?? '',
      model: this.form.controls.model.value ?? '',
      plate: this.form.controls.plate.value ?? '',
      serialNumber: this.form.controls.serialNumber.value ?? '',
      year: String(this.form.controls.year.value ?? ''),
      ownershipCardFileName: this.ownershipCardFile(),
      soatFileName: this.soatFile(),
      technicalReviewFileName: this.technicalReviewFile(),
      plateOrSerialPhotoFileName: this.serialPhotoFile(),
      selfieWithVehicleReady: this.selfieWithMotorcycle(),
      fullVehiclePhotoReady: this.fullMotorcyclePhoto(),
      plateOrSerialPhotoReady: this.licensePlatePhoto(),
    };

    this.onboardingStateService.setVehicleData(data);
  }

  private normalizePhoneWithCountryCode(phone: string): string {
    const trimmed = (phone ?? '').trim();
    if (trimmed.startsWith('+57')) {
      return trimmed;
    }

    return `+57${trimmed.replace(/^\+/, '')}`;
  }

  private getFile(event: Event): File | undefined {
    const input = event.target as HTMLInputElement;
    return input.files?.[0];
  }
}
