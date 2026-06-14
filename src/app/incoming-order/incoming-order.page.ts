import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { interval, Subject, takeUntil } from 'rxjs';
import { OrderService } from '../core/services/order.service';

@Component({
  selector: 'app-incoming-order',
  standalone: true,
  imports: [CommonModule, IonContent],
  templateUrl: './incoming-order.page.html',
  styleUrls: ['./incoming-order.page.scss'],
})
export class IncomingOrderPage implements OnInit, OnDestroy {
  currentOrder: any = null;
  secondsLeft = 30;
  pauseSecondsLeft = 0;
  isPaused = false;
  private hasShownAtLeastOneOrder = false;
  private consecutiveEmptyPolls = 0;
  private destroy$ = new Subject<void>();
  private countdownStop$ = new Subject<void>();
  private pauseStop$ = new Subject<void>();
  private queue: any[] = [];
  private seenOrderIds = new Set<string>();
  private isFetching = false;

  constructor(
    private readonly router: Router,
    private readonly orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.fetchAvailableOrder();

    interval(5000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (!this.currentOrder && !this.isPaused) {
          this.fetchAvailableOrder();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.stopCountdown();
    this.stopPauseCountdown();
  }

  private fetchAvailableOrder(): void {
    if (this.isFetching || this.isPaused) {
      return;
    }

    this.isFetching = true;
    this.orderService
      .getAvailableOrders()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const incoming = Array.isArray(response?.data) ? response.data : [];

          if (incoming.length === 0) {
            this.consecutiveEmptyPolls += 1;
          } else {
            this.consecutiveEmptyPolls = 0;
          }

          for (const order of incoming) {
            if (!order?.id) {
              continue;
            }

            const alreadyQueued = this.queue.some(
              (queued) => queued.id === order.id
            );
            if (!this.seenOrderIds.has(order.id) && !alreadyQueued) {
              this.queue.push(order);
            }
          }

          this.showNextOrderOrPause();
          this.isFetching = false;
        },
        error: () => {
          this.isFetching = false;
        },
      });
  }

  private showNextOrderOrPause(): void {
    if (this.currentOrder || this.isPaused) {
      return;
    }

    const nextOrder = this.queue.shift();
    if (nextOrder?.id) {
      this.currentOrder = nextOrder;
      this.hasShownAtLeastOneOrder = true;
      this.startCountdown();
      return;
    }

    // Evita entrar en pausa de 60s apenas abre la pantalla sin haber mostrado pedidos.
    if (!this.hasShownAtLeastOneOrder) {
      return;
    }

    // Solo pausa cuando realmente llevamos varios sondeos vacios seguidos.
    if (this.consecutiveEmptyPolls < 2) {
      return;
    }

    this.startPauseWindow();
  }

  private startCountdown(): void {
    this.stopCountdown();
    this.secondsLeft = 30;

    interval(1000)
      .pipe(takeUntil(this.countdownStop$), takeUntil(this.destroy$))
      .subscribe(() => {
        this.secondsLeft = Math.max(0, this.secondsLeft - 1);
        if (this.secondsLeft === 0) {
          this.reject(true);
        }
      });
  }

  private stopCountdown(): void {
    this.countdownStop$.next();
    this.countdownStop$.complete();
    this.countdownStop$ = new Subject<void>();
  }

  private clearOrderView(): void {
    this.stopCountdown();
    this.currentOrder = null;
    this.secondsLeft = 30;
    this.showNextOrderOrPause();
  }

  private startPauseWindow(): void {
    this.stopPauseCountdown();
    this.isPaused = true;
    this.pauseSecondsLeft = 60;

    interval(1000)
      .pipe(takeUntil(this.pauseStop$), takeUntil(this.destroy$))
      .subscribe(() => {
        this.pauseSecondsLeft = Math.max(0, this.pauseSecondsLeft - 1);

        if (this.pauseSecondsLeft === 0) {
          this.isPaused = false;
          this.stopPauseCountdown();
          this.fetchAvailableOrder();
        }
      });
  }

  private stopPauseCountdown(): void {
    this.pauseStop$.next();
    this.pauseStop$.complete();
    this.pauseStop$ = new Subject<void>();
  }

  reject(isAutoTimeout = false): void {
    if (!this.currentOrder?.id) {
      return;
    }

    const orderId = this.currentOrder.id;
    this.orderService
      .rejectAssignment(orderId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.seenOrderIds.add(orderId);
        this.clearOrderView();
      });
  }

  accept(): void {
    if (!this.currentOrder?.id) {
      return;
    }

    this.orderService
      .acceptAssignment(this.currentOrder.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.seenOrderIds.add(this.currentOrder.id);
        this.stopPauseCountdown();
        this.isPaused = false;
        localStorage.setItem('active_order_id', this.currentOrder.id);
        this.router.navigateByUrl('/active-order');
      });
  }

  goToDashboard(): void {
    this.router.navigateByUrl('/dashboard');
  }

  goToHistory(): void {
    this.router.navigateByUrl('/history');
  }

  get timeLeftLabel(): string {
    const seconds = this.secondsLeft.toString().padStart(2, '0');
    return `0:${seconds}`;
  }

  get pauseTimeLeftLabel(): string {
    const seconds = this.pauseSecondsLeft.toString().padStart(2, '0');
    return `0:${seconds}`;
  }
}
