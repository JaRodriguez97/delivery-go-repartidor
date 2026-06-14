import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

@Component({
  selector: 'app-support-confirmation',
  standalone: true,
  imports: [IonContent],
  templateUrl: './support-confirmation.page.html',
  styleUrls: ['./support-confirmation.page.scss'],
})
export class SupportConfirmationPage {
  constructor(private readonly router: Router) {}

  backHome(): void {
    this.router.navigateByUrl('/dashboard');
  }
}
