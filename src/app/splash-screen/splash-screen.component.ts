import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-splash-screen',
  standalone: true,
  imports: [],
  templateUrl: './splash-screen.component.html',
  styleUrls: ['./splash-screen.component.scss'],
})
export class SplashScreenComponent {
  visible = signal(true);
  hiding = signal(false);

  constructor() {
    setTimeout(() => {
      this.hiding.set(true);
      setTimeout(() => this.visible.set(false), 600);
    }, 2500);
  }
}
