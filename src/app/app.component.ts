import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { SplashScreenComponent } from './splash-screen/splash-screen.component';
import { RiderLocationSyncService } from './core/services/rider-location-sync.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, SplashScreenComponent],
})
export class AppComponent {
  private readonly riderLocationSyncService = inject(RiderLocationSyncService);

  constructor() {
    this.riderLocationSyncService.start();
  }
}
