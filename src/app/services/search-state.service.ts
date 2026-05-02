import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SearchStateService {
  readonly pendingCity = signal<string | null>(null);

  search(city: string): void {
    this.pendingCity.set(city);
  }
}