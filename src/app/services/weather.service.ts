import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, forkJoin, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  Coordinates, CurrentWeather, HourlyItem, DailyItem
} from '../models/weather.model';

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private base = environment.openWeatherBaseUrl;
  private key  = environment.openWeatherApiKey;

  constructor(private http: HttpClient) {}

  // Autocomplete
  searchCities(query: string): Observable<Coordinates[]> {
    const url = `${this.base}/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${this.key}`;
    return this.http.get<any[]>(url).pipe(
      map(data => data.map(c => ({
        lat: c.lat,
        lon: c.lon,
        name: c.name,
        country: c.country
      }))),
      catchError(this.handleError)
    );
  }

  // Current + forecast in parallel
  loadWeather(lat: number, lon: number): Observable<{
    current: CurrentWeather;
    hourly: HourlyItem[];
    daily: DailyItem[];
  }> {
    
    const currentUrl = `${this.base}/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${this.key}`;
    const forecastUrl = `${this.base}/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${this.key}`;

    return forkJoin({
      current:  this.http.get<any>(currentUrl),
      forecast: this.http.get<any>(forecastUrl)
    }).pipe(
      map(({ current, forecast }) => ({
        current: this.mapCurrent(current, forecast),
        hourly:  this.mapHourly(forecast.list),
        daily:   this.mapDaily(forecast.list)
      })),
      catchError(this.handleError)
    );
  }

  private mapCurrent(c: any, forecast: any): CurrentWeather {
    const first = forecast.list?.[0];
    return {
        city:        c.name,
        country:     c.sys.country,
        temp:        c.main.temp,
        feelsLike:   c.main.feels_like,
        humidity:    c.main.humidity,
        windSpeed:   Math.round(c.wind.speed * 3.6),
        description: c.weather[0].description,
        icon:        c.weather[0].icon,
        rainChance:  Math.round((first?.pop ?? 0) * 100)
    };
    }

  private mapHourly(list: any[]): HourlyItem[] {
    return list.slice(0, 6).map(item => ({
      time: `${new Date(item.dt * 1000).getHours()}:00`,
      temp: item.main.temp,
      icon: item.weather[0].icon
    }));
  }

  private mapDaily(list: any[]): DailyItem[] {
    const days: Record<string, any> = {};

    list.forEach(item => {
      const key = new Date(item.dt * 1000).toISOString().split('T')[0];
      if (!days[key]) days[key] = { temps: [], icons: [], dt: item.dt };
      days[key].temps.push(item.main.temp);
      days[key].icons.push(item.weather[0].icon);
    });

    return Object.values(days).slice(0, 5).map((day, i) => ({
      label:   i === 0 ? 'Today' : new Date(day.dt * 1000).toLocaleDateString('en', { weekday: 'short' }),
      tempMax: Math.max(...day.temps),
      tempMin: Math.min(...day.temps),
      icon:    day.icons[Math.floor(day.icons.length / 2)]
    }));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    if (error.status === 0) {
      return throwError(() => new Error('NO_CONNECTION'));
    }
    if (error.status === 404) {
      return throwError(() => new Error('CITY_NOT_FOUND'));
    }
    if (error.status === 401) {
      return throwError(() => new Error('INVALID_KEY'));
    }
    return throwError(() => new Error('UNKNOWN_ERROR'));
  }
}