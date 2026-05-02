import { Injectable, signal } from '@angular/core';
import { CachedCity } from '../models/weather.model';

const STORAGE_KEY = 'weather_recent_cities';
const MAX_CITIES = 5;

@Injectable({ providedIn: 'root' })
export class CacheService {
  private _cities = signal<CachedCity[]>(this.load());

  readonly cities = this._cities.asReadonly();

  private load(): CachedCity[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    } catch {
      return [];
    }
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._cities()));
  }

  add(city: CachedCity): void {
    const filtered = this._cities().filter(
      c => !(c.name === city.name && c.country === city.country)
    );
    this._cities.set([city, ...filtered].slice(0, MAX_CITIES));
    this.save();
  }

  remove(city: CachedCity): void {
    this._cities.update(list =>
      list.filter(c => !(c.name === city.name && c.country === city.country))
    );
    this.save();
  }
}