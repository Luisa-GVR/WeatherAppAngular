import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeatherComponent } from './features/weather/weather.component';
import { SidebarComponent } from './features/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, WeatherComponent, SidebarComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}