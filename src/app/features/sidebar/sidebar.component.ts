import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CacheService } from '../../services/cache.service';
import { CachedCity } from '../../models/weather.model';
import { SearchStateService } from '../../services/search-state.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  @Output() citySelected = new EventEmitter<string>();

  constructor(public cache: CacheService, public searchState: SearchStateService) {}

  select(city: CachedCity): void {
    this.searchState.search(city.name);
    }

  remove(event: Event, city: CachedCity): void {
    event.stopPropagation();
    this.cache.remove(city);
  }
}