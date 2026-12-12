import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import {
  HeritageHouse,
  PointOfInterest,
  Recommendation,
  TourRoute
} from '../../core/models';
import { CatalogCardComponent } from '../../shared/catalog-card.component';
import { MapMarker, MapView } from '../../shared/map-view.component';
import {
  formatMinutes,
  heritageLevelLabel,
  poiCategory,
  themeLabel
} from '../../shared/visuals';

interface RecommendationOption {
  value: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, CatalogCardComponent, MapView],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly points = signal<PointOfInterest[]>([]);
  readonly houses = signal<HeritageHouse[]>([]);
  readonly routes = signal<TourRoute[]>([]);
  readonly recommendations = signal<Recommendation[]>([]);
  readonly loading = signal(true);
  readonly recoLoading = signal(false);
  readonly search = signal('');
  readonly minutes = signal(90);
  readonly selectedInterests = signal<string[]>(['casonas', 'historia']);
  readonly formatMinutes = formatMinutes;
  readonly themeLabel = themeLabel;

  readonly interests: RecommendationOption[] = [
    { value: 'historia', label: 'Historia', icon: 'bi-hourglass-split' },
    { value: 'casonas', label: 'Casonas', icon: 'bi-house-heart' },
    { value: 'religioso', label: 'Templos', icon: 'bi-building' },
    { value: 'fotografía', label: 'Fotografía', icon: 'bi-camera' },
    { value: 'gastronomía', label: 'Sabores', icon: 'bi-cup-hot' },
    { value: 'arte', label: 'Arte', icon: 'bi-palette' },
    { value: 'plaza', label: 'Plazas', icon: 'bi-bounding-box' }
  ];

  readonly durations = [
    { value: 45, label: '45 min' },
    { value: 90, label: '1 h 30 min' },
    { value: 180, label: 'Media jornada' }
  ];

  ngOnInit(): void {
    forkJoin({
      points: this.catalog.points({ limit: 24 }),
      houses: this.catalog.houses({ limit: 12 }),
      routes: this.catalog.routes({ limit: 12 })
    }).subscribe({
      next: ({ points, houses, routes }) => {
        this.points.set(points.items);
        this.houses.set(houses.items);
        this.routes.set(routes.items);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toast.error(readableError(error));
      }
    });

    this.loadRecommendations();
  }

  featuredPoints(): PointOfInterest[] {
    const featured = this.points().filter((item) => item.isFeatured);
    const rest = this.points().filter((item) => !item.isFeatured);
    return [...featured, ...rest].slice(0, 3);
  }

  featuredHouses(): HeritageHouse[] {
    const featured = this.houses().filter((item) => item.isFeatured);
    const rest = this.houses().filter((item) => !item.isFeatured);
    return [...featured, ...rest].slice(0, 3);
  }

  featuredRoutes(): TourRoute[] {
    return [...this.routes()].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured)).slice(0, 3);
  }

  markers(): MapMarker[] {
    const points = this.points()
      .filter((item) => item.location?.coordinates)
      .slice(0, 6)
      .map<MapMarker>((item) => ({
        id: item._id,
        kind: 'poi',
        title: item.name,
        subtitle: poiCategory(item.category).label,
        coordinates: item.location!.coordinates as [number, number],
        url: `/puntos-de-interes/${item.slug ?? item._id}`
      }));

    const houses = this.houses()
      .filter((item) => item.location?.coordinates)
      .slice(0, 4)
      .map<MapMarker>((item) => ({
        id: item._id,
        kind: 'house',
        title: item.name,
        subtitle: heritageLevelLabel(item.heritageLevel),
        coordinates: item.location!.coordinates as [number, number],
        url: `/casonas/${item.slug ?? item._id}`
      }));

    return [...points, ...houses];
  }

  poiKicker(item: PointOfInterest): string {
    return poiCategory(item.category).label;
  }

  poiMeta(item: PointOfInterest): string[] {
    return [item.visitInfo?.schedule ?? 'Horario libre', item.visitInfo?.ticketPrice ?? 'Entrada gratuita'];
  }

  houseMeta(item: HeritageHouse): string[] {
    return [item.constructionPeriod ?? 'Época colonial', heritageLevelLabel(item.heritageLevel)];
  }

  routeMeta(item: TourRoute): string[] {
    return [formatMinutes(item.durationMinutes), `${item.stops?.length ?? 0} paradas`];
  }

  toggleInterest(value: string): void {
    const current = this.selectedInterests();
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    this.selectedInterests.set(next.length ? next : [value]);
    this.loadRecommendations();
  }

  selectMinutes(value: number): void {
    this.minutes.set(value);
    this.loadRecommendations();
  }

  loadRecommendations(): void {
    this.recoLoading.set(true);
    this.catalog.recommendationsQuery(this.selectedInterests().join(','), this.minutes()).subscribe({
      next: (result) => {
        this.recommendations.set(result.items);
        this.recoLoading.set(false);
      },
      error: (error) => {
        this.recoLoading.set(false);
        this.toast.error(readableError(error));
      }
    });
  }

  submitSearch(event: Event): void {
    event.preventDefault();
    const term = this.search().trim();
    this.router.navigate(['/puntos-de-interes'], {
      queryParams: term ? { search: term } : {}
    });
  }
}
