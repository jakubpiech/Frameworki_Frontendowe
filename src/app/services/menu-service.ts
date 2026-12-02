import { inject, Service, signal } from '@angular/core';
import { Cuisine, MenuCategory } from '../Model/restaurant.model';
import { API_URL } from '../api-url';
import { HttpClient } from '@angular/common/http';

@Service()
export class MenuService {
  readonly #http = inject(HttpClient);
  getByCuisine(cuisine: Cuisine) {
    return this.#http.get<MenuCategory[]>(`${API_URL}/categories`, { params: { cuisine } });
  }
}
