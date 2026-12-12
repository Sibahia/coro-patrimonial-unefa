import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { CitizenReport } from '../../core/models';
import { MapMarker, MapView } from '../../shared/map-view.component';
import {
  formatDate,
  reportCategories,
  reportCategory,
  reportStatusLabel
} from '../../shared/visuals';

@Component({
  selector: 'app-reports-page',
  imports: [FormsModule, MapView],
  templateUrl: './reports-page.component.html'
})
export class ReportsPageComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly reports = signal<CitizenReport[]>([]);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly filter = signal('all');
  readonly categories = reportCategories;
  readonly reportStatusLabel = reportStatusLabel;
  readonly reportCategory = reportCategory;
  readonly formatDate = formatDate;

  readonly title = signal('');
  readonly description = signal('');
  readonly category = signal('damage');
  readonly priority = signal<'low' | 'medium' | 'high'>('medium');
  readonly address = signal('');
  readonly latitude = signal<number | null>(null);
  readonly longitude = signal<number | null>(null);
  readonly reporterName = signal('');
  readonly reporterEmail = signal('');
  readonly locating = signal(false);

  readonly filtered = computed(() => {
    const value = this.filter();
    if (value === 'all') return this.reports();
    return this.reports().filter((item) => item.reportStatus === value);
  });

  readonly pendingCount = computed(
    () => this.reports().filter((item) => item.reportStatus === 'pending' || item.reportStatus === 'reviewing').length
  );

  readonly resolvedCount = computed(
    () => this.reports().filter((item) => item.reportStatus === 'resolved').length
  );

  readonly markers = computed<MapMarker[]>(() =>
    this.filtered()
      .filter((item) => Array.isArray(item.location?.coordinates))
      .map((item) => ({
        id: item._id,
        kind: 'report' as const,
        title: item.title,
        subtitle: reportCategory(item.category).label,
        coordinates: item.location!.coordinates as [number, number]
      }))
  );

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.catalog.reports({ limit: 100 }).subscribe({
      next: (result) => {
        this.reports.set(result.items);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toast.error(readableError(error));
      }
    });
  }

  setFilter(value: string): void {
    this.filter.set(value);
  }

  useMyLocation(): void {
    if (!navigator.geolocation) {
      this.toast.error('Tu navegador no permite obtener la ubicación.');
      return;
    }
    this.locating.set(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.latitude.set(Number(position.coords.latitude.toFixed(6)));
        this.longitude.set(Number(position.coords.longitude.toFixed(6)));
        this.locating.set(false);
        this.toast.success('Ubicación capturada. Puedes ajustarla antes de enviar.');
      },
      () => {
        this.locating.set(false);
        this.toast.error('No pudimos obtener tu ubicación. Puedes escribir la dirección.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  submit(event: Event): void {
    event.preventDefault();
    if (!this.title().trim() || !this.description().trim()) {
      this.toast.error('El título y la descripción son obligatorios.');
      return;
    }

    const lat = this.latitude();
    const lng = this.longitude();
    const hasLocation = typeof lat === 'number' && typeof lng === 'number';

    this.submitting.set(true);
    this.catalog
      .createReport({
        title: this.title().trim(),
        description: this.description().trim(),
        category: this.category(),
        priority: this.priority(),
        placeType: 'other',
        reporter: {
          name: this.reporterName().trim() || 'Ciudadano anónimo',
          email: this.reporterEmail().trim() || undefined
        },
        location: hasLocation
          ? { type: 'Point', coordinates: [lng!, lat!], address: this.address().trim() || undefined }
          : undefined
      })
      .subscribe({
        next: (report) => {
          this.submitting.set(false);
          this.reports.update((items) => [report, ...items]);
          this.toast.success('Reporte enviado. Gracias por cuidar el patrimonio.');
          this.resetForm();
        },
        error: (error) => {
          this.submitting.set(false);
          this.toast.error(readableError(error));
        }
      });
  }

  private resetForm(): void {
    this.title.set('');
    this.description.set('');
    this.category.set('damage');
    this.priority.set('medium');
    this.address.set('');
    this.latitude.set(null);
    this.longitude.set(null);
    this.reporterName.set('');
    this.reporterEmail.set('');
  }

  statusClass(value?: string): string {
    if (value === 'resolved') return 'status-resolved';
    if (value === 'reviewing') return 'status-reviewing';
    if (value === 'rejected') return 'status-rejected';
    return 'status-pending';
  }
}
