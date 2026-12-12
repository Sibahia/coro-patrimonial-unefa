import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { CitizenReport, HeritageHouse, PointOfInterest } from '../../core/models';
import { MapMarker, MapView } from '../../shared/map-view.component';
import {
  formatDate,
  heritageLevelLabel,
  poiCategory,
  poiCategories,
  reportCategory,
  reportStatusLabel
} from '../../shared/visuals';

interface MapResult {
  id: string;
  kind: 'poi' | 'house' | 'report';
  title: string;
  subtitle: string;
  description: string;
  url: string;
  coordinates?: [number, number];
  meta: string;
}

@Component({
  selector: 'app-map-page',
  imports: [RouterLink, MapView],
  templateUrl: './map-page.component.html'
})
export class MapPageComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly points = signal<PointOfInterest[]>([]);
  readonly houses = signal<HeritageHouse[]>([]);
  readonly reports = signal<CitizenReport[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');
  readonly category = signal('all');
  readonly showPoints = signal(true);
  readonly showHouses = signal(true);
  readonly showReports = signal(false);
  readonly selected = signal<MapResult | null>(null);
  readonly categories = poiCategories;

  ngOnInit(): void {
    forkJoin({
      points: this.catalog.points({ limit: 100 }),
      houses: this.catalog.houses({ limit: 100 }),
      reports: this.catalog.reports({ limit: 100 })
    }).subscribe({
      next: ({ points, houses, reports }) => {
        this.points.set(points.items);
        this.houses.set(houses.items);
        this.reports.set(reports.items);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toast.error(readableError(error));
      }
    });
  }

  readonly results = computed<MapResult[]>(() => {
    const term = this.search().trim().toLowerCase();
    const category = this.category();

    const matches = (text: string): boolean => !term || text.toLowerCase().includes(term);

    const points: MapResult[] = this.showPoints()
      ? this.points()
          .filter((item) => category === 'all' || item.category === category)
          .filter((item) => matches(`${item.name} ${item.category} ${item.shortDescription ?? ''} ${(item.tags ?? []).join(' ')}`))
          .map((item) => ({
            id: item._id,
            kind: 'poi',
            title: item.name,
            subtitle: poiCategory(item.category).label,
            description: item.shortDescription ?? '',
            url: `/puntos-de-interes/${item.slug ?? item._id}`,
            coordinates: item.location?.coordinates as [number, number] | undefined,
            meta: item.visitInfo?.schedule ?? 'Horario libre'
          }))
      : [];

    const houses: MapResult[] = this.showHouses()
      ? this.houses()
          .filter((item) => matches(`${item.name} ${item.code} ${item.architecturalStyle ?? ''} ${(item.tags ?? []).join(' ')}`))
          .map((item) => ({
            id: item._id,
            kind: 'house',
            title: item.name,
            subtitle: heritageLevelLabel(item.heritageLevel),
            description: item.shortDescription ?? '',
            url: `/casonas/${item.slug ?? item._id}`,
            coordinates: item.location?.coordinates as [number, number] | undefined,
            meta: item.constructionPeriod ?? 'Época colonial'
          }))
      : [];

    const reports: MapResult[] = this.showReports()
      ? this.reports()
          .filter((item) => matches(`${item.title} ${item.category} ${item.description}`))
          .map((item) => ({
            id: item._id,
            kind: 'report',
            title: item.title,
            subtitle: reportCategory(item.category).label,
            description: item.description,
            url: '/reportes',
            coordinates: item.location?.coordinates as [number, number] | undefined,
            meta: `${reportStatusLabel(item.reportStatus)} · ${formatDate(item.createdAt)}`
          }))
      : [];

    return [...points, ...houses, ...reports];
  });

  readonly markers = computed<MapMarker[]>(() =>
    this.results()
      .filter((item) => Array.isArray(item.coordinates) && item.coordinates.length === 2)
      .map((item) => ({
        id: item.id,
        kind: item.kind,
        title: item.title,
        subtitle: item.subtitle,
        coordinates: item.coordinates!,
        url: item.url
      }))
  );

  select(result: MapResult): void {
    this.selected.set(result);
  }

  markerSelected(marker: MapMarker): void {
    const found = this.results().find((item) => item.id === marker.id);
    if (found) this.selected.set(found);
  }

  setCategory(value: string): void {
    this.category.set(value);
  }

  toggleLayer(layer: 'points' | 'houses' | 'reports'): void {
    if (layer === 'points') this.showPoints.update((value) => !value);
    if (layer === 'houses') this.showHouses.update((value) => !value);
    if (layer === 'reports') this.showReports.update((value) => !value);
  }

  clearFilters(): void {
    this.search.set('');
    this.category.set('all');
    this.showPoints.set(true);
    this.showHouses.set(true);
    this.showReports.set(false);
  }

  iconFor(kind: 'poi' | 'house' | 'report'): string {
    if (kind === 'house') return 'bi-house-heart-fill';
    if (kind === 'report') return 'bi-exclamation-diamond-fill';
    return 'bi-geo-alt-fill';
  }
}
