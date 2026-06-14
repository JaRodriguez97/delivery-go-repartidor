export type RiderStatus = 'PENDING' | 'ACTIVE' | 'INACTIVE';

export interface RiderProfile {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  photoUrl?: string;
}

export interface RiderVehicle {
  type: string;
  brand?: string;
  model?: string;
  plate?: string;
  serialNumber?: string;
  color?: string;
  year?: number;
}

export interface RiderDocument {
  id: string;
  documentType: string;
  documentUrl: string;
  verified: boolean;
  reviewStatus?: string;
}

export interface Rider {
  id: string;
  userId?: string;
  status: RiderStatus;
  profile?: RiderProfile;
  vehicle?: RiderVehicle;
  documents?: RiderDocument[];
}

export interface RiderAvailability {
  isOnline: boolean;
  lastSeen?: string;
}

export interface RiderDocumentUpload {
  documentType: string;
  file: File;
}

export interface RegisterRiderPayload {
  firstName: string;
  lastName: string;
  documentId: string;
  phone: string;
  email: string;
  password: string;
  // workZone?: string;
  vehicleType: 'MOTORCYCLE' | 'BICYCLE';
  brand?: string;
  model?: string;
  plate?: string;
  serialNumber?: string;
  year?: number;
  usesBicycle: boolean;
  idFile: File;
  licenseFile?: File;
  selfieFile: File;
  ownershipCardFile?: File;
  soatFile?: File;
  technicalReviewFile?: File;
  selfieWithVehicleFile: File;
  fullVehiclePhotoFile: File;
  plateOrSerialPhotoFile: File;
}
