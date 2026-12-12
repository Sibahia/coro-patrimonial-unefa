import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { PointOfInterest, TourRoute } from '../../core/models';
import { MapMarker, MapView } from '../../shared/map-view.component';
import { formatMinutes, mapsLink, poiCategory, themeLabel } from '../../shared/visuals';

@Component({
  selector: 'app-poi-detail',
  imports: [RouterLink, MapView],
  templateUrl: './poi-detail.component.html'
})
export class PoiDetailComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  readonly item = signal<PointOfInterest | null>(null);
  readonly relatedRoutes = signal<TourRoute[]>([]);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      if (!slug) return;
      this.load(slug);
    });
  }

  private load(slug: string): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.catalog.point(slug).subscribe({
      next: (item) => {
        this.item.set(item);
        this.loading.set(false);
        this.loadRoutes(item._id);
      },
      error: (error) => {
        this.loading.set(false);
        if (error?.status === 404) {
          this.notFound.set(true);
          return;
        }
        this.toast.error(readableError(error));
      }
    });
  }

  private loadRoutes(id: string): void {
    this.catalog.routes({ limit: 40 }).subscribe({
      next: (result) => {
        this.relatedRoutes.set(
          result.items.filter((route) => route.stops?.some((stop) => stop.placeId === id))
        );
      },
      error: () => this.relatedRoutes.set([])
    });
  }

  category(item: PointOfInterest) {
    return poiCategory(item.category);
  }

  markers(item: PointOfInterest): MapMarker[] {
    if (!item.location?.coordinates) return [];
    return [
      {
        id: item._id,
        kind: 'poi',
        title: item.name,
        subtitle: poiCategory(item.category).label,
        coordinates: item.location.coordinates as [number, number]
      }
    ];
  }

  readonly mapsLink = mapsLink;
  readonly formatMinutes = formatMinutes;
  readonly themeLabel = themeLabel;
}
