import { Component, OnInit, inject, signal } from '@angular/core';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { TourRoute } from '../../core/models';
import { CatalogCardComponent } from '../../shared/catalog-card.component';
import { formatMinutes, routeThemes, themeLabel } from '../../shared/visuals';

@Component({
  selector: 'app-route-list',
  imports: [CatalogCardComponent],
  templateUrl: './route-list.component.html'
})
export class RouteListComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly routes = signal<TourRoute[]>([]);
  readonly loading = signal(true);
  readonly total = signal(0);
  readonly theme = signal('all');
  readonly themes = routeThemes;
  readonly themeLabel = themeLabel;
  readonly formatMinutes = formatMinutes;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.catalog
      .routes({ limit: 40, theme: this.theme() === 'all' ? undefined : this.theme() })
      .subscribe({
        next: (result) => {
          this.routes.set(result.items);
          this.total.set(result.total);
          this.loading.set(false);
        },
        error: (error) => {
          this.loading.set(false);
          this.toast.error(readableError(error));
        }
      });
  }

  setTheme(value: string): void {
    this.theme.set(value);
    this.load();
  }

  meta(item: TourRoute): string[] {
    return [
      formatMinutes(item.durationMinutes),
      `${item.stops?.length ?? 0} paradas`,
      item.difficulty === 'moderate' ? 'Dificultad moderada' : item.difficulty === 'demanding' ? 'Exigente' : 'Fácil de caminar'
    ];
  }
}
