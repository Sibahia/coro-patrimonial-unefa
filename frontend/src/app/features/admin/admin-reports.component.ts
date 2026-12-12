import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { CitizenReport } from '../../core/models';
import {
  formatDate,
  reportCategories,
  reportCategory,
  reportStatusLabel
} from '../../shared/visuals';

@Component({
  selector: 'app-admin-reports',
  imports: [FormsModule],
  templateUrl: './admin-reports.component.html'
})
export class AdminReportsComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly reports = signal<CitizenReport[]>([]);
  readonly loading = signal(true);
  readonly filter = signal('all');
  readonly search = signal('');
  readonly editing = signal<CitizenReport | null>(null);
  readonly saving = signal(false);

  status = 'pending';
  notes = '';

  readonly statuses = [
    { value: 'pending', label: 'Pendiente' },
    { value: 'reviewing', label: 'En revisión' },
    { value: 'resolved', label: 'Resuelto' },
    { value: 'rejected', label: 'Rechazado' }
  ];
  readonly reportCategory = reportCategory;
  readonly reportStatusLabel = reportStatusLabel;
  readonly formatDate = formatDate;
  readonly categories = reportCategories;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.catalog
      .reports({
        limit: 100,
        search: this.search().trim() || undefined,
        reportStatus: this.filter() === 'all' ? undefined : this.filter()
      })
      .subscribe({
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
    this.load();
  }

  manage(report: CitizenReport): void {
    this.editing.set(report);
    this.status = report.reportStatus;
    this.notes = report.resolutionNotes ?? '';
  }

  closeManage(): void {
    this.editing.set(null);
  }

  saveStatus(): void {
    const report = this.editing();
    if (!report) return;

    this.saving.set(true);
    this.catalog
      .updateReport(report._id, {
        reportStatus: this.status as CitizenReport['reportStatus'],
        resolutionNotes: this.notes.trim() || undefined
      })
      .subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.reports.update((items) =>
            items.map((item) => (item._id === updated._id ? updated : item))
          );
          this.editing.set(null);
          this.toast.success('Seguimiento del reporte actualizado.');
        },
        error: (error) => {
          this.saving.set(false);
          this.toast.error(readableError(error));
        }
      });
  }

  remove(report: CitizenReport): void {
    if (!window.confirm(`¿Eliminar el reporte "${report.title}"?`)) return;
    this.catalog.deleteReport(report._id).subscribe({
      next: () => {
        this.reports.update((items) => items.filter((item) => item._id !== report._id));
        this.toast.success('Reporte eliminado.');
      },
      error: (error) => this.toast.error(readableError(error))
    });
  }

  statusClass(value?: string): string {
    if (value === 'resolved') return 'status-resolved';
    if (value === 'reviewing') return 'status-reviewing';
    if (value === 'rejected') return 'status-rejected';
    return 'status-pending';
  }

  priorityLabel(value?: string): string {
    if (value === 'high') return 'Alta';
    if (value === 'low') return 'Baja';
    return 'Media';
  }
}
