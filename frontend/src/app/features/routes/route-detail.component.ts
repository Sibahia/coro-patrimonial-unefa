import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { HeritageHouse, PointOfInterest, RouteStop, TourRoute } from '../../core/models';
import { MapMarker, MapView } from '../../shared/map-view.component';
import {
  difficultyLabel,
  formatMinutes,
  mapsLink,
  poiCategory,
  themeLabel
} from '../../shared/visuals';

interface StopView {
  stop: RouteStop;
  place?: PointOfInterest | HeritageHouse;
}

@Component({
  selector: 'app-route-detail',
  imports: [RouterLink, MapView],
  templateUrl: './route-detail.component.html'
})
export class RouteDetailComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  readonly item = signal<TourRoute | null>(null);
  readonly points = signal<PointOfInterest[]>([]);
  readonly houses = signal<HeritageHouse[]>([]);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  readonly themeLabel = themeLabel;
  readonly formatMinutes = formatMinutes;
  readonly difficultyLabel = difficultyLabel;
  readonly mapsLink = mapsLink;

  readonly stops = computed<StopView[]>(() => {
    const route = this.item();
    if (!route) return [];
    return (route.stops ?? [])
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((stop) => ({
        stop,
        place:
          stop.placeType === 'pointOfInterest'
            ? this.points().find((item) => item._id === stop.placeId)
            : this.houses().find((item) => item._id === stop.placeId)
      }));
  });

  readonly markers = computed<MapMarker[]>(() => {
    const route = this.item();
    if (!route) return [];
    return this.stops()
      .filter((entry) => Array.isArray(entry.place?.location?.coordinates))
      .map((entry) => ({
        id: entry.stop.placeId,
        kind: entry.stop.placeType === 'heritageHouse' ? ('house' as const) : ('poi' as const),
        title: entry.stop.title,
        subtitle: `Parada ${entry.stop.order}`,
        coordinates: entry.place!.location!.coordinates as [number, number],
        url: this.stopUrl(entry.stop)
      }));
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      if (slug) this.load(slug);
    });
  }

  private load(slug: string): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.catalog.route(slug).subscribe({
      next: (route) => {
        this.item.set(route);
        this.loading.set(false);
        this.loadPlaces();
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

  private loadPlaces(): void {
    forkJoin({
      points: this.catalog.points({ limit: 100 }),
      houses: this.catalog.houses({ limit: 100 })
    }).subscribe({
      next: ({ points, houses }) => {
        this.points.set(points.items);
        this.houses.set(houses.items);
      },
      error: () => {
        this.points.set([]);
        this.houses.set([]);
      }
    });
  }

  stopUrl(stop: RouteStop): string {
    if (stop.placeType === 'heritageHouse') {
      const house = this.houses().find((item) => item._id === stop.placeId);
      return `/casonas/${house?.slug ?? stop.placeId}`;
    }
    const point = this.points().find((item) => item._id === stop.placeId);
    return `/puntos-de-interes/${point?.slug ?? stop.placeId}`;
  }

  stopKicker(entry: StopView): string {
    if (entry.stop.placeType === 'heritageHouse') {
      return 'Casona patrimonial';
    }
    const place = entry.place as PointOfInterest | undefined;
    return place ? poiCategory(place.category).label : 'Punto de interés';
  }

  stopDescription(entry: StopView): string {
    const place = entry.place;
    if (!place) return entry.stop.notes ?? '';
    return place.shortDescription ?? entry.stop.notes ?? '';
  }

  coordinatesFor(entry: StopView): number[] | undefined {
    return entry.place?.location?.coordinates as number[] | undefined;
  }
}
