import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { BottomNavComponent } from '../shared/bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [IonContent, BottomNavComponent],
  templateUrl: './order-history.page.html',
  styleUrls: ['./order-history.page.scss'],
})
export class OrderHistoryPage {
  constructor(private readonly router: Router) {}

  go(url: string): void {
    this.router.navigateByUrl(url);
  }
}
