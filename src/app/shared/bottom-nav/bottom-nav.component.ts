import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

interface NavItem {
  label: string;
  icon: string;
  route: '/dashboard' | '/history' | '/earnings' | '/profile';
}

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  templateUrl: './bottom-nav.component.html',
})
export class BottomNavComponent {
  private readonly router = inject(Router);

  readonly items: NavItem[] = [
    { label: 'Inicio', icon: 'home', route: '/dashboard' },
    { label: 'Pedidos', icon: 'list_alt', route: '/history' },
    {
      label: 'Ganancias',
      icon: 'account_balance_wallet',
      route: '/earnings',
    },
    { label: 'Perfil', icon: 'person', route: '/profile' },
  ];

  go(route: NavItem['route']): void {
    this.router.navigateByUrl(route);
  }

  isActive(route: NavItem['route']): boolean {
    return this.router.url.split('?')[0] === route;
  }
}
