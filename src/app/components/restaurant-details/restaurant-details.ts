import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Restaurants } from '../../services/restaurants';
import { Cuisine, MenuCategory, Product, Restaurant } from '../../Model/restaurant.model';
import { MenuService } from '../../services/menu-service';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart-service';
import { AuthService } from '../../services/auth-service';
import { loadStatus } from '../../Model/loading.model';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [RouterLink],
  selector: 'app-restaurant-details',
  styleUrl: './restaurant-details.scss',
  templateUrl: './restaurant-details.html',
})
export class RestaurantDetails {
  readonly #cartService = inject(CartService);
  pendingProduct = signal<Product | null>(null);
  readonly id = input.required<string>();
  private restaurantService = inject(Restaurants);

  readonly restaurantDetails = signal<Restaurant | null>(null);
  readonly status = signal<loadStatus>('Loading');

  private menuService = inject(MenuService);

  load(id: number) {
    this.status.set('Loading');
    this.restaurantService.getOne(id).subscribe({
      next: (restaurant) => {
        this.restaurantDetails.set(restaurant);
        this.restaurantService.findDetails(restaurant);
        this.status.set('Success');
      },
      error: (err: unknown) => {
        const notFound = err instanceof HttpErrorResponse && err.status === 404;
        this.status.set(notFound ? 'NotFound' : 'Error');
      },
    });
  }
  retry() {
    const id = this.id();
    this.load(Number(id));
  }
  readonly #loadOnChange = effect(() => {
    const id = this.id();
    if (Number.isNaN(Number(id))) {
      this.status.set('NotFound');
      return;
    }
    this.load(Number(id));
  });
  readonly menuCategories = signal<MenuCategory[]>([]);
  readonly categoriesLoading = signal<loadStatus>('Loading');
  loadMenu(cuisine: Cuisine) {
    this.categoriesLoading.set('Loading');
    this.menuService.getByCuisine(cuisine).subscribe({
      next: (categories) => {
        this.menuCategories.set(categories);
        this.categoriesLoading.set(categories.length === 0 ? 'NotFound' : 'Success');
      },
      error: () => {
        this.categoriesLoading.set('Error');
      },
    });
  }
  readonly #loadMenuOnChange = effect(() => {
    const restaurant = this.restaurantDetails();
    if (!restaurant) {
      return;
    }
    this.loadMenu(restaurant.cuisine);
  });
  addToCart(product: Product) {
    const restaurant = this.restaurantDetails();
    if (!restaurant) {
      return;
    }
    const added = this.#cartService.addProduct(restaurant.id, product);
    if (!added) {
      this.pendingProduct.set(product);
    }
  }
  cancelAdding() {
    this.pendingProduct.set(null);
  }
  replaceCart() {
    const product = this.pendingProduct();
    const restaurant = this.restaurantDetails();
    if (!product || !restaurant) {
      return;
    }
    this.#cartService.clear();
    this.#cartService.addProduct(restaurant.id, product);
    this.pendingProduct.set(null);
  }
}
