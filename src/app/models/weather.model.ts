export interface Coordinates {
  lat: number;
  lon: number;
  name: string;
  country: string;
}

export interface CurrentWeather {
  city: string;
  country: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  rainChance: number;
}

export interface HourlyItem {
  time: string;
  temp: number;
  icon: string;
}

export interface DailyItem {
  label: string;
  tempMax: number;
  tempMin: number;
  icon: string;
}

export interface CachedCity {
  name: string;
  country: string;
}