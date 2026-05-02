# Weather App - Angular

Weather application that shows current conditions, hourly forecasts, and 5-day outlooks for any city in the world. Built with Angular and powered by the OpenWeatherMap API.

## Screenshots

Desktop
![Desktop view](./screenshots/desktop.png)

Mobile
![Mobile view](./screenshots/mobile.png)

## Features

- Search any city worldwide with autocomplete suggestions
- Current weather with temperature, humidity, wind and real feel
- Hourly forecast for the rest of the day
- 5-day weather outlook
- Toggle between Celsius and Kelvin
- Cache of last 5 searches

## Requirements

- Node.js
- npm
- Angular CLI (`npm install -g @angular/cli`)
- OpenWeatherMap API key (free at openweathermap.org)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Add your API key to `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  openWeatherApiKey: 'your_api_key',
  openWeatherBaseUrl: 'https://api.openweathermap.org'
};
```

3. Start the development server:
```bash
ng serve
```

4. Open `http://localhost:4200`
