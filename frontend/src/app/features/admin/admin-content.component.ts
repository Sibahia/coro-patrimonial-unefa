import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable, forkJoin } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import {
  HeritageHouse,
  PointOfInterest,
  RouteStop,
  TourRoute
} from '../../core/models';
import {
  formatMinutes,
  heritageLevelLabel,
  poiCategories,
  poiCategory,
  publicationLabel,
  routeThemes,
  themeLabel
} from '../../shared/visuals';

type Entity = 'poi' | 'house' | 'route';

interface Row {
  _id: string;
  name: string;
  shortDescription?: string;
  description?: string;
  history?: string;
  tags?: string[];
  location?: { coordinates?: [number, number] | number[]; address?: string };
  publicationStatus: 'draft' | 'published' | 'archived';
  isFeatured?: boolean;
  status: boolean;
  category?: string;
  code?: string;
  heritageLevel?: string;
  architecturalStyle?: string;
  theme?: string;
  durationMinutes?: number;
  distanceMeters?: number;
  difficulty?: string;
  ownersHistory?: string;
  stops?: RouteStop[];
}

interface ContentForm {
  name: string;
  code: string;
  category: string;
  heritageLevel: string;
  architecturalStyle: string;
  theme: string;
  durationMinutes: number;
  distanceMeters: number;
  difficulty: string;
  shortDescription: string;
  description: string;
  history: string;
  ownersHistory: string;
  address: string;
  publicationStatus: string;
  isFeatured: boolean;
  tags: string;
  latitude: number | null;
  longitude: number | null;
}

const blank = (): ContentForm => ({
  name: '',
  code: '',
  category: 'plaza',
  heritageLevel: 'local',
  architecturalStyle: '',
  theme: 'general',
  durationMinutes: 60,
  distanceMeters: 0,
  difficulty: 'easy',
  shortDescription: '',
  description: '',
  history: '',
  ownersHistory: '',
  address: '',
  publicationStatus: 'draft',
  isFeatured: false,
  tags: '',
  latitude: null,
  longitude: null
});

@Component({
  selector: 'app-admin-content',
  imports: [FormsModule],
  templateUrl: './admin-content.component.html'
})
export class AdminContentComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  readonly entity = signal<Entity>('poi');
  readonly items = signal<Row[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly editorOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly search = signal('');
  readonly publicationFilter = signal('all');
  readonly includeDeleted = signal(false);

  readonly points = signal<PointOfInterest[]>([]);
  readonly houses = signal<HeritageHouse[]>([]);
  selectedStops: string[] = [];
  form: ContentForm = blank();

  readonly categories = poiCategories;
  readonly themes = routeThemes;
  readonly publicationLabel = publicationLabel;
  readonly heritageLevelLabel = heritageLevelLabel;
  readonly themeLabel = themeLabel;
  readonly formatMinutes = formatMinutes;

  ngOnInit(): void {
    this.load();
  }

  setEntity(entity: Entity): void {
    this.entity.set(entity);
    this.editorOpen.set(false);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    const query = {
      limit: 100,
      search: this.search().trim() || undefined,
      publicationStatus: this.publicationFilter() === 'all' ? undefined : this.publicationFilter(),
      includeDeleted: this.includeDeleted() || undefined
    };

    const done = (result: { items: Row[] }) => {
      this.items.set(result.items);
      this.loading.set(false);
    };
    const failed = (error: unknown) => {
      this.loading.set(false);
      this.toast.error(readableError(error));
    };

    if (this.entity() === 'poi') {
      this.catalog.points(query).subscribe({ next: done, error: failed });
    } else if (this.entity() === 'house') {
      this.catalog.houses(query).subscribe({ next: done, error: failed });
    } else {
      this.catalog.routes(query).subscribe({ next: done, error: failed });
    }
  }

  applyFilters(): void {
    this.load();
  }

  startCreate(): void {
    this.editingId.set(null);
    this.form = blank();
    this.selectedStops = [];
    this.editorOpen.set(true);
    if (this.entity() === 'route') this.loadPlaces();
  }

  startEdit(item: Row): void {
    this.editingId.set(item._id);
    const coordinates = item.location?.coordinates as [number, number] | undefined;
    const base = {
      name: item.name,
      shortDescription: item.shortDescription ?? '',
      description: item.description ?? '',
      publicationStatus: item.publicationStatus,
      isFeatured: Boolean(item.isFeatured),
      tags: (item.tags ?? []).join(', '),
      latitude: coordinates ? coordinates[1] : null,
      longitude: coordinates ? coordinates[0] : null,
      address: item.location?.address ?? ''
    };

    if (this.entity() === 'poi') {
      const poi = item as PointOfInterest;
      this.form = {
        ...blank(),
        ...base,
        category: poi.category,
        history: poi.history ?? ''
      };
    } else if (this.entity() === 'house') {
      const house = item as HeritageHouse;
      this.form = {
        ...blank(),
        ...base,
        code: house.code,
        heritageLevel: house.heritageLevel ?? 'local',
        architecturalStyle: house.architecturalStyle ?? '',
        address: house.address ?? base.address,
        history: house.history ?? '',
        ownersHistory: house.ownersHistory ?? ''
      };
    } else {
      const route = item as TourRoute;
      this.form = {
        ...blank(),
        ...base,
        theme: route.theme,
        durationMinutes: route.durationMinutes ?? 60,
        distanceMeters: route.distanceMeters ?? 0,
        difficulty: route.difficulty ?? 'easy'
      };
      this.selectedStops = (route.stops ?? [])
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((stop) => `${stop.placeType === 'heritageHouse' ? 'house' : 'poi'}:${stop.placeId}`);
      this.loadPlaces();
    }

    this.editorOpen.set(true);
  }

  closeEditor(): void {
    this.editorOpen.set(false);
    this.saving.set(false);
  }

  save(): void {
    if (!this.form.name.trim()) {
      this.toast.error('El nombre es obligatorio.');
      return;
    }
    if (this.entity() === 'house' && !this.form.code.trim()) {
      this.toast.error('El código de la casona es obligatorio.');
      return;
    }

    const tags = this.form.tags
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);
    const coordinates =
      typeof this.form.latitude === 'number' && typeof this.form.longitude === 'number'
        ? ([this.form.longitude, this.form.latitude] as [number, number])
        : undefined;

    const base: Record<string, unknown> = {
      name: this.form.name.trim(),
      shortDescription: this.form.shortDescription.trim() || undefined,
      publicationStatus: this.form.publicationStatus,
      isFeatured: this.form.isFeatured,
      tags: tags.length ? tags : undefined,
      location: coordinates
        ? {
            type: 'Point',
            coordinates,
            address: this.form.address.trim() || undefined
          }
        : undefined
    };

    if (this.entity() === 'poi') {
      Object.assign(base, {
        category: this.form.category,
        description: this.form.description.trim() || undefined,
        history: this.form.history.trim() || undefined
      });
    } else if (this.entity() === 'house') {
      Object.assign(base, {
        code: this.form.code.trim(),
        heritageLevel: this.form.heritageLevel,
        architecturalStyle: this.form.architecturalStyle.trim() || undefined,
        address: this.form.address.trim() || undefined,
        description: this.form.description.trim() || undefined,
        history: this.form.history.trim() || undefined,
        ownersHistory: this.form.ownersHistory.trim() || undefined
      });
    } else {
      Object.assign(base, {
        description: this.form.description.trim() || undefined,
        theme: this.form.theme,
        durationMinutes: Number(this.form.durationMinutes) || undefined,
        distanceMeters: Number(this.form.distanceMeters) || undefined,
        difficulty: this.form.difficulty,
        stops: this.buildStops()
      });
    }

    this.saving.set(true);
    const id = this.editingId();
    const request = (
      this.entity() === 'poi'
        ? id
          ? this.catalog.updatePoint(id, base)
          : this.catalog.createPoint(base)
        : this.entity() === 'house'
          ? id
            ? this.catalog.updateHouse(id, base)
            : this.catalog.createHouse(base)
          : id
            ? this.catalog.updateRoute(id, base)
            : this.catalog.createRoute(base)
    ) as Observable<unknown>;

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(id ? 'Ficha actualizada correctamente.' : 'Ficha creada correctamente.');
        this.closeEditor();
        this.load();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.toast.error(readableError(error));
      }
    });
  }

  remove(item: Row): void {
    if (!window.confirm(`¿Enviar "${item.name}" a la papelera lógica? Podrás restaurarla.`)) return;
    const request = (
      this.entity() === 'poi'
        ? this.catalog.deletePoint(item._id)
        : this.entity() === 'house'
          ? this.catalog.deleteHouse(item._id)
          : this.catalog.deleteRoute(item._id)
    ) as Observable<unknown>;

    request.subscribe({
      next: () => {
        this.toast.success('Registro eliminado. Puedes restaurarlo desde la papelera.');
        this.load();
      },
      error: (error: unknown) => this.toast.error(readableError(error))
    });
  }

  restore(item: Row): void {
    const request = (
      this.entity() === 'poi'
        ? this.catalog.restorePoint(item._id)
        : this.entity() === 'house'
          ? this.catalog.restoreHouse(item._id)
          : this.catalog.restoreRoute(item._id)
    ) as Observable<unknown>;

    request.subscribe({
      next: () => {
        this.toast.success('Registro restaurado.');
        this.load();
      },
      error: (error: unknown) => this.toast.error(readableError(error))
    });
  }

  toggleStop(key: string): void {
    this.selectedStops = this.selectedStops.includes(key)
      ? this.selectedStops.filter((item) => item !== key)
      : [...this.selectedStops, key];
  }

  moveStop(key: string, direction: -1 | 1): void {
    const index = this.selectedStops.indexOf(key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= this.selectedStops.length) return;
    const copy = [...this.selectedStops];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    this.selectedStops = copy;
  }

  stopLabel(key: string): string {
    const [kind, id] = key.split(':');
    if (kind === 'house') {
      return this.houses().find((item) => item._id === id)?.name ?? 'Casona';
    }
    return this.points().find((item) => item._id === id)?.name ?? 'Punto de interés';
  }

  rowKicker(item: Row): string {
    if (this.entity() === 'poi') return poiCategory((item as PointOfInterest).category).label;
    if (this.entity() === 'house') return (item as HeritageHouse).code;
    const route = item as TourRoute;
    return `${themeLabel(route.theme)} · ${formatMinutes(route.durationMinutes)}`;
  }

  rowDescription(item: Row): string {
    if (item.shortDescription) return item.shortDescription;
    if (this.entity() === 'house') return (item as HeritageHouse).history || 'Sin descripción';
    const withDescription = item as PointOfInterest | TourRoute;
    return withDescription.description || 'Sin descripción';
  }

  isDeleted(item: Row): boolean {
    return item.status === false;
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
      error: (error) => this.toast.error(readableError(error))
    });
  }

  private buildStops(): RouteStop[] {
    const stops: RouteStop[] = [];
    this.selectedStops.forEach((key, index) => {
      const [kind, id] = key.split(':');
      if (kind === 'house') {
        const house = this.houses().find((item) => item._id === id);
        if (house) {
          stops.push({
            order: index + 1,
            placeType: 'heritageHouse',
            placeId: id,
            title: house.name,
            estimatedMinutes: 15
          });
        }
        return;
      }
      const point = this.points().find((item) => item._id === id);
      if (point) {
        stops.push({
          order: index + 1,
          placeType: 'pointOfInterest',
          placeId: id,
          title: point.name,
          estimatedMinutes: 20
        });
      }
    });
    return stops;
  }
}
