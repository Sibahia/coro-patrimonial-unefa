import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { HeritageHouse } from '../../core/models';
import { CatalogCardComponent } from '../../shared/catalog-card.component';
import { heritageLevelLabel, heritageLevels } from '../../shared/visuals';

@Component({
  selector: 'app-house-list',
  imports: [CatalogCardComponent],
  templateUrl: './house-list.component.html'
})
export class HouseListComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly houses = signal<HeritageHouse[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');
  readonly level = signal('all');
  readonly total = signal(0);
  readonly levels = heritageLevels;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.catalog
      .houses({
        limit: 60,
        search: this.search().trim() || undefined,
        heritageLevel: this.level() === 'all' ? undefined : this.level()
      })
      .subscribe({
        next: (result) => {
          this.houses.set(result.items);
          this.total.set(result.total);
          this.loading.set(false);
        },
        error: (error) => {
          this.loading.set(false);
          this.toast.error(readableError(error));
        }
      });
  }

  setLevel(value: string): void {
    this.level.set(value);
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

  meta(item: HeritageHouse): string[] {
    return [item.constructionPeriod ?? 'Época colonial', heritageLevelLabel(item.heritageLevel)];
  }
}
