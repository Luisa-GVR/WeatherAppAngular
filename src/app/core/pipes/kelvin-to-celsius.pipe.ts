import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'kelvinToCelsius',
  standalone: true
})
export class KelvinToCelsiusPipe implements PipeTransform {
  transform(kelvin: number, unit: 'C' | 'K' = 'C'): string {
    if (kelvin == null) return '—';
    if (unit === 'K') return `${Math.round(kelvin)} K`;
    return `${Math.round(kelvin - 273.15)} °C`;
  }
}