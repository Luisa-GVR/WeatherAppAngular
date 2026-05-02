import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject, switchMap, of } from 'rxjs';
import { WeatherService } from '../../services/weather.service';
import { CacheService } from '../../services/cache.service';
import { KelvinToCelsiusPipe } from '../../core/pipes/kelvin-to-celsius.pipe';
import { CurrentWeather, HourlyItem, DailyItem, Coordinates } from '../../models/weather.model';

import { SearchStateService } from '../../services/search-state.service';
import { effect } from '@angular/core';

type ErrorType = 'NO_CONNECTION' | 'CITY_NOT_FOUND' | 'INVALID_KEY' | 'UNKNOWN_ERROR' | null;

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [CommonModule, FormsModule, KelvinToCelsiusPipe],
  templateUrl: './weather.component.html',
  styleUrl: './weather.component.css'
})
export class WeatherComponent implements OnInit {
  searchQuery = '';
  suggestions = signal<Coordinates[]>([]);
  showSuggestions = signal(false);

  loading = signal(false);
  error = signal<ErrorType>(null);

  current   = signal<CurrentWeather | null>(null);
  hourly    = signal<HourlyItem[]>([]);
  daily     = signal<DailyItem[]>([]);

  private searchSubject = new Subject<string>();

  constructor(
  private weatherService: WeatherService,
  private cache: CacheService,
  private searchState: SearchStateService
) {
  // effect runs whenever pendingCity changes
  effect(() => {
    const city = this.searchState.pendingCity();
    if (city) this.loadByName(city);
  });
}

  ngOnInit(): void {
    // Autocomplete with debounce
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => query.length >= 2
        ? this.weatherService.searchCities(query)
        : of([])
      )
    ).subscribe({
      next: cities => {
        this.suggestions.set(cities);
        this.showSuggestions.set(cities.length > 0);
      },
      error: () => this.suggestions.set([])
    });

    // Load last searched city or default
    const recent = this.cache.cities();
    this.loadByName(recent.length ? recent[0].name : 'Mexico City');
  }

  onSearchInput(): void {
    this.searchSubject.next(this.searchQuery);
  }

  onSearchEnter(): void {
    if (!this.searchQuery.trim()) return;
    this.hideSuggestions();
    this.loadByName(this.searchQuery.trim());
  }

  selectSuggestion(city: Coordinates): void {
    this.searchQuery = `${city.name}, ${city.country}`;
    this.hideSuggestions();
    this.loadWeatherByCoords(city.lat, city.lon, city.name, city.country);
  }

  showKelvin = signal(false);

  toggleUnit(): void {
    this.showKelvin.update(v => !v);
  }

  loadByName(name: string): void {
    this.searchQuery = name;
    this.loading.set(true);
    this.error.set(null);

    this.weatherService.searchCities(name).subscribe({
      next: coords => {
        if (!coords.length) {
          this.loading.set(false);
          this.error.set('CITY_NOT_FOUND');
          return;
        }
        const c = coords[0];
        this.loadWeatherByCoords(c.lat, c.lon, c.name, c.country);
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err.message as ErrorType);
      }
    });
  }

  private loadWeatherByCoords(lat: number, lon: number, name: string, country: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.weatherService.loadWeather(lat, lon).subscribe({
      next: ({ current, hourly, daily }) => {
        this.current.set(current);
        this.hourly.set(hourly);
        this.daily.set(daily);
        this.loading.set(false);
        this.cache.add({ name, country });
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err.message as ErrorType);
      }
    });
  }

  hideSuggestions(): void {
    this.showSuggestions.set(false);
  }

  iconUrl(icon: string): string {
    return `https://openweathermap.org/img/wn/${icon}@2x.png`;
  }

  get errorMessage(): string {
    const messages: Record<string, string> = {
      NO_CONNECTION:  'No internet connection. Check your network and try again.',
      CITY_NOT_FOUND: 'City not found. Try a different name.',
      INVALID_KEY:    'Invalid API key. Check your environment.ts file.',
      UNKNOWN_ERROR:  'Something went wrong. Please try again.'
    };
    return messages[this.error() ?? ''] ?? '';
  }
}