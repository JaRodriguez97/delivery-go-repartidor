import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { BottomNavComponent } from '../shared/bottom-nav/bottom-nav.component';
import { RiderService } from '../core/services/rider.service';
import { OrderService } from '../core/services/order.service';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [IonContent, BottomNavComponent],
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit, OnDestroy {
  readonly isOnline = signal(true);
  readonly locationPermission = signal<
    'granted' | 'denied' | 'prompt' | 'unsupported' | 'unknown'
  >('unknown');
  activeOrder: any | null = null;
  private refreshSub?: Subscription;

  constructor(
    private readonly router: Router,
    private readonly riderService: RiderService,
    private readonly orderService: OrderService
  ) {
    if (typeof window !== 'undefined') {
      this.isOnline.set(localStorage.getItem('rider_is_online') !== 'false');
    }
  }

  ngOnInit(): void {
    this.requestLocationPermission();
    this.loadActiveOrder();

    this.refreshSub = interval(10000).subscribe(() => {
      this.loadActiveOrder();
    });
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }

  go(url: string): void {
    this.router.navigateByUrl(url);
  }

  goToIncomingOrders(): void {
    this.router.navigateByUrl('/incoming-order');
  }

  private loadActiveOrder(): void {
    if (typeof window === 'undefined') {
      this.activeOrder = null;
      return;
    }

    const activeOrderId = localStorage.getItem('active_order_id');
    if (!activeOrderId) {
      this.activeOrder = null;
      return;
    }

    this.orderService.getById(activeOrderId).subscribe({
      next: (order) => {
        this.activeOrder = order;
      },
      error: () => {
        localStorage.removeItem('active_order_id');
        this.activeOrder = null;
      },
    });
  }

  private requestLocationPermission(): void {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      this.locationPermission.set('unsupported');
      return;
    }

    const permissionsApi = (navigator as any).permissions;

    if (permissionsApi?.query) {
      permissionsApi
        .query({ name: 'geolocation' })
        .then((status: PermissionStatus) => {
          const state = (status.state || 'unknown') as
            | 'granted'
            | 'denied'
            | 'prompt'
            | 'unknown';

          this.locationPermission.set(
            state === 'granted' || state === 'denied' || state === 'prompt'
              ? state
              : 'unknown'
          );

          if (state === 'prompt') {
            this.triggerGeolocationPrompt();
          }

          status.onchange = () => {
            const nextState = (status.state || 'unknown') as
              | 'granted'
              | 'denied'
              | 'prompt'
              | 'unknown';
            this.locationPermission.set(
              nextState === 'granted' ||
                nextState === 'denied' ||
                nextState === 'prompt'
                ? nextState
                : 'unknown'
            );
          };
        })
        .catch(() => {
          this.triggerGeolocationPrompt();
        });
      return;
    }

    this.triggerGeolocationPrompt();
  }

  private triggerGeolocationPrompt(): void {
    navigator.geolocation.getCurrentPosition(
      () => this.locationPermission.set('granted'),
      () => this.locationPermission.set('denied'),
      {
        enableHighAccuracy: true,
        timeout: 7000,
        maximumAge: 0,
      }
    );
  }

  get locationStatusLabel(): string {
    switch (this.locationPermission()) {
      case 'granted':
        return 'Ubicacion activa';
      case 'denied':
        return 'Sin permisos de ubicacion';
      case 'prompt':
        return 'Permiso de ubicacion pendiente';
      case 'unsupported':
        return 'Ubicacion no soportada';
      default:
        return 'Verificando ubicacion';
    }
  }

  formatMoney(value: number | null | undefined): string {
    const amount = Number(value ?? 0);
    return `$ ${amount.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;
  }

  formatOrderCode(id?: string): string {
    return `#${(id ?? '').slice(0, 8).toUpperCase()}`;
  }

  onToggleAvailability(event: Event): void {
    const input = event.target as HTMLInputElement;
    const next = Boolean(input.checked);

    this.riderService.toggleMyAvailability(next).subscribe({
      next: (response) => {
        this.isOnline.set(Boolean(response?.isOnline));
        if (typeof window !== 'undefined') {
          localStorage.setItem(
            'rider_is_online',
            String(Boolean(response?.isOnline))
          );
        }
      },
      error: () => {
        input.checked = this.isOnline();
      },
    });
  }
}
