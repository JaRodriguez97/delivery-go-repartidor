import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { BottomNavComponent } from '../shared/bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-driver-profile',
  standalone: true,
  imports: [IonContent, BottomNavComponent],
  templateUrl: './driver-profile.page.html',
  styleUrls: ['./driver-profile.page.scss'],
})
export class DriverProfilePage {
  constructor(private readonly router: Router) {}

  go(url: string): void {
    this.router.navigateByUrl(url);
  }

  logout(): void {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('auth_logged_in');
    }

    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
