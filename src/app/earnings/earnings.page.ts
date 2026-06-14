import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { BottomNavComponent } from '../shared/bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-earnings',
  standalone: true,
  imports: [IonContent, BottomNavComponent],
  templateUrl: './earnings.page.html',
  styleUrls: ['./earnings.page.scss'],
})
export class EarningsPage {
  constructor(private readonly router: Router) {}

  go(url: string): void {
    this.router.navigateByUrl(url);
  }
}
