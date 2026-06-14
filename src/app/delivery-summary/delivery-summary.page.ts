import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

@Component({
  selector: 'app-delivery-summary',
  standalone: true,
  imports: [IonContent],
  templateUrl: './delivery-summary.page.html',
  styleUrls: ['./delivery-summary.page.scss'],
})
export class DeliverySummaryPage {
  constructor(private readonly router: Router) {}

  finish(): void {
    this.router.navigateByUrl('/dashboard');
  }
}
