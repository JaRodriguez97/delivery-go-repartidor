import { Injectable, OnDestroy } from '@angular/core';
import { Subscription, interval } from 'rxjs';
import { AuthService } from './auth.service';
import { TrackingService } from './tracking.service';

@Injectable({
  providedIn: 'root',
})
export class RiderLocationSyncService implements OnDestroy {
  private locationSyncSub?: Subscription;

  constructor(
    private readonly authService: AuthService,
    private readonly trackingService: TrackingService
  ) {
    this.start();
  }

  start(): void {
    if (this.locationSyncSub) {
      return;
    }

    this.pushCurrentLocation();

    this.locationSyncSub = interval(5000).subscribe(() => {
      this.pushCurrentLocation();
    });
  }

  stop(): void {
    this.locationSyncSub?.unsubscribe();
    this.locationSyncSub = undefined;
  }

  ngOnDestroy(): void {
    this.stop();
  }

  private pushCurrentLocation(): void {
    const token = this.authService.getToken();
    const currentUser = this.authService.currentUser();
    if (!token || currentUser?.role !== 'RIDER') {
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.trackingService
          .updateMyLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            speed:
              typeof position.coords.speed === 'number' &&
              position.coords.speed >= 0
                ? position.coords.speed
                : undefined,
            heading:
              typeof position.coords.heading === 'number' &&
              position.coords.heading >= 0
                ? position.coords.heading
                : undefined,
            recordedAt: new Date(position.timestamp).toISOString(),
          })
          .subscribe({
            error: () => {
              // Ignora errores de tracking para no interrumpir la app.
            },
          });
      },
      () => {
        // Ignora errores de geolocalizacion para no afectar la UX principal.
      },
      {
        enableHighAccuracy: true,
        timeout: 7000,
        maximumAge: 5000,
      }
    );
  }
}
