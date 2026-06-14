import { Injectable, signal } from '@angular/core';

export interface OnboardingPersonalData {
  fullName: string;
  documentId: string;
  phone: string;
  email: string;
  password: string;
  //   workZone: string;
  usesBicycle: boolean;
}

export interface OnboardingFiles {
  idFile?: File;
  licenseFile?: File;
  selfieFile?: File;
  ownershipCardFile?: File;
  soatFile?: File;
  technicalReviewFile?: File;
  selfieWithVehicleFile?: File;
  fullVehiclePhotoFile?: File;
  plateOrSerialPhotoFile?: File;
}

export interface OnboardingVehicleData {
  brand: string;
  model: string;
  plate: string;
  serialNumber: string;
  year: string;
  ownershipCardFileName: string;
  soatFileName: string;
  technicalReviewFileName: string;
  plateOrSerialPhotoFileName: string;
  selfieWithVehicleReady: boolean;
  fullVehiclePhotoReady: boolean;
  plateOrSerialPhotoReady: boolean;
}

const ONBOARDING_PERSONAL_DATA_KEY = 'rider_onboarding_personal_data';
const ONBOARDING_VEHICLE_DATA_KEY = 'rider_onboarding_vehicle_data';
const ONBOARDING_CHECKS_KEY = 'rider_onboarding_checks';

@Injectable({
  providedIn: 'root',
})
export class OnboardingStateService {
  readonly personalData = signal<OnboardingPersonalData | null>(
    this.readStoredPersonalData()
  );
  readonly vehicleData = signal<OnboardingVehicleData | null>(
    this.readStoredVehicleData()
  );
  readonly files = signal<OnboardingFiles>({});

  setPersonalData(data: OnboardingPersonalData): void {
    this.personalData.set(data);

    if (typeof window !== 'undefined') {
      localStorage.setItem(ONBOARDING_PERSONAL_DATA_KEY, JSON.stringify(data));
    }
  }

  setVehicleData(data: OnboardingVehicleData): void {
    this.vehicleData.set(data);

    if (typeof window !== 'undefined') {
      localStorage.setItem(ONBOARDING_VEHICLE_DATA_KEY, JSON.stringify(data));
    }
  }

  setFile(key: keyof OnboardingFiles, file: File | undefined): void {
    this.files.update((current) => ({
      ...current,
      [key]: file,
    }));
  }

  clear(): void {
    this.personalData.set(null);
    this.vehicleData.set(null);
    this.files.set({});

    if (typeof window !== 'undefined') {
      localStorage.removeItem(ONBOARDING_PERSONAL_DATA_KEY);
      localStorage.removeItem(ONBOARDING_VEHICLE_DATA_KEY);
      localStorage.removeItem(ONBOARDING_CHECKS_KEY);
    }
  }

  private readStoredPersonalData(): OnboardingPersonalData | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const raw = localStorage.getItem(ONBOARDING_PERSONAL_DATA_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as OnboardingPersonalData;
    } catch {
      return null;
    }
  }

  private readStoredVehicleData(): OnboardingVehicleData | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const raw = localStorage.getItem(ONBOARDING_VEHICLE_DATA_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as OnboardingVehicleData;
    } catch {
      return null;
    }
  }
}
