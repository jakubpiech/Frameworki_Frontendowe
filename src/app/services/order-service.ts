import { effect, inject, Service, signal } from '@angular/core';
import { NewOrder, Order, OrderStatus } from '../Model/order.model';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api-url';

@Service()
export class OrderService {
  readonly #http = inject(HttpClient);
  readonly #orders = signal<Order[]>([]);
  readonly orders = this.#orders.asReadonly();
  readonly #persist = effect(() => {
    localStorage.setItem('orders', JSON.stringify(this.#orders()));
  });

  constructor() {
    this.load();
  }
  load() {
    this.#http.get<Order[]>(`${API_URL}/orders`).subscribe({
      next: (orders) => {
        this.#orders.set(orders);
      },
    });
  }
  createOrder(input: NewOrder) {
    const order: Order = { ...input, id: crypto.randomUUID(), status: 'new' };
    return this.#http.post<Order>(`${API_URL}/orders`, order);
  }
  addOrder(order: Order) {
    this.#orders.update((orders) => [...orders, order]);
  }
  getById(id: string): Order | undefined {
    return this.#orders().find((order) => order.id === id);
  }
  getByUserId(userId: string): Order[] {
    return this.#orders().filter((order) => order.userId === userId);
  }
  updateStatus(id: string, status: OrderStatus): boolean {
    const existing = this.#orders().find((order) => order.id === id);
    if (!existing) {
      return false;
    }
    this.#orders.update((orders) =>
      orders.map((order) => (order.id === id ? { ...order, status } : order)),
    );
    return true;
  }
}
