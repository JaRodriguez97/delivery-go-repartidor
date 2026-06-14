import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { OrderService } from '../core/services/order.service';

@Component({
  selector: 'app-active-order',
  standalone: true,
  imports: [CommonModule, IonContent],
  templateUrl: './active-order.page.html',
  styleUrls: ['./active-order.page.scss'],
})
export class ActiveOrderPage implements OnInit {
  activeOrder: any = null;

  constructor(
    private readonly router: Router,
    private readonly orderService: OrderService
  ) {}

  ngOnInit(): void {
    const orderId = localStorage.getItem('active_order_id');
    if (orderId) {
      this.orderService.updateDeliveryStatus(orderId, 'IN_TRANSIT').subscribe();
      this.orderService.getById(orderId).subscribe((order) => {
        this.activeOrder = order;
      });
    }
  }

  get orderCode(): string {
    return `#${(this.activeOrder?.id ?? '---').slice(0, 8).toUpperCase()}`;
  }

  get restaurantName(): string {
    return this.activeOrder?.restaurant?.name ?? 'Restaurante';
  }

  get customerName(): string {
    return this.activeOrder?.customer?.name ?? 'Cliente';
  }

  get customerAddress(): string {
    return this.activeOrder?.customerAddress ?? 'Dirección no disponible';
  }

  get paymentMethodLabel(): string {
    return this.activeOrder?.paymentMethod ?? 'No especificado';
  }

  get estimatedRangeLabel(): string {
    const minutes = Number(this.activeOrder?.estimatedDurationMinutes ?? 20);
    const min = Math.max(10, minutes - 5);
    const max = Math.max(min + 5, minutes + 5);
    return `${min} - ${max} min`;
  }

  back(): void {
    this.router.navigateByUrl('/dashboard');
  }

  complete(): void {
    const orderId = window.localStorage.getItem('active_order_id');
    if (orderId) {
      this.orderService.updateDeliveryStatus(orderId, 'DELIVERED').subscribe();
      localStorage.removeItem('active_order_id');
    }
    this.router.navigateByUrl('/delivery-summary');
  }
}
