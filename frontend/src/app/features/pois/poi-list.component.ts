import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { PointOfInterest } from '../../core/models';
import { CatalogCardComponent } from '../../shared/catalog-card.component';
import { poiCategories, poiCategory } from '../../shared/visuals';

@Component({
  selector: 'app-poi-list',
  imports: [CatalogCardComponent],
  templateUrl: './poi-list.component.html'
})
export class PoiListComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly points = signal<PointOfInterest[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');
  readonly category = signal('all');
  readonly total = signal(0);
  readonly categories = poiCategories;

  ngOnInit(): void {
    const initial = this.route.snapshot.queryParamMap.get('search') ?? '';
    this.search.set(initial);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.catalog
      .points({
        limit: 60,
        search: this.search().trim() || undefined,
        category: this.category() === 'all' ? undefined : this.category()
      })
      .subscribe({
        next: (result) => {
          this.points.set(result.items);
          this.total.set(result.total);
          this.loading.set(false);
        },
        error: (error) => {
          this.loading.set(false);
          this.toast.error(readableError(error));
        }
      });
  }

  setCategory(value: string): void {
    this.category.set(value);
    this.load();
  }

  submit(event: Event): void {
    event.preventDefault();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { search: this.search().trim() || null },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
    this.load();
  }

  kicker(item: PointOfInterest): string {
    return poiCategory(item.category).label;
  }

  meta(item: PointOfInterest): string[] {
    return [item.visitInfo?.schedule ?? 'Horario libre', item.visitInfo?.ticketPrice ?? 'Entrada gratuita'];
  }
}
