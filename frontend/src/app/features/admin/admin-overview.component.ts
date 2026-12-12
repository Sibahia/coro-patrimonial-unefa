import { Component, OnInit, inject, output, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { CitizenReport } from '../../core/models';
import { formatDate, reportCategory, reportStatusLabel } from '../../shared/visuals';

type AdminTab = 'overview' | 'content' | 'reports' | 'users';

@Component({
  selector: 'app-admin-overview',
  template: `
    <div class="overview-grid">
      <button type="button" class="stat-card" (click)="goTo.emit('content')">
        <span class="stat-icon poi"><i class="bi bi-geo-alt-fill"></i></span>
        <span class="stat-value">{{ counts().points }}</span>
        <span class="stat-label">Puntos de interés</span>
        <i class="bi bi-arrow-up-right stat-arrow"></i>
      </button>
      <button type="button" class="stat-card" (click)="goTo.emit('content')">
        <span class="stat-icon house"><i class="bi bi-house-heart-fill"></i></span>
        <span class="stat-value">{{ counts().houses }}</span>
        <span class="stat-label">Casonas patrimoniales</span>
        <i class="bi bi-arrow-up-right stat-arrow"></i>
      </button>
      <button type="button" class="stat-card" (click)="goTo.emit('content')">
        <span class="stat-icon route"><i class="bi bi-signpost-split-fill"></i></span>
        <span class="stat-value">{{ counts().routes }}</span>
        <span class="stat-label">Recorridos</span>
        <i class="bi bi-arrow-up-right stat-arrow"></i>
      </button>
      <button type="button" class="stat-card" (click)="goTo.emit('reports')">
        <span class="stat-icon report"><i class="bi bi-exclamation-diamond-fill"></i></span>
        <span class="stat-value">{{ counts().pending }}</span>
        <span class="stat-label">Reportes por atender</span>
        <i class="bi bi-arrow-up-right stat-arrow"></i>
      </button>
    </div>

    <div class="overview-columns">
      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>Reportes recientes</h2>
            <p class="muted-small">Últimas incidencias enviadas por la ciudadanía.</p>
          </div>
          <button type="button" class="link-button" (click)="goTo.emit('reports')">Ver todos</button>
        </div>

        @if (loading()) {
          @for (item of [1, 2, 3]; track item) {
            <div class="skeleton list-skeleton"></div>
          }
        } @else if (!recent().length) {
          <p class="empty-inline">Todavía no hay reportes registrados.</p>
        } @else {
          <div class="mini-list">
            @for (item of recent(); track item._id) {
              <button type="button" class="mini-row" (click)="goTo.emit('reports')">
                <span class="report-icon"><i class="bi" [class]="reportCategory(item.category).icon"></i></span>
                <span class="mini-copy">
                  <strong>{{ item.title }}</strong>
                  <small>{{ reportCategory(item.category).label }} · {{ formatDate(item.createdAt) }}</small>
                </span>
                <span class="status-badge" [class]="statusClass(item.reportStatus)">
                  {{ reportStatusLabel(item.reportStatus) }}
                </span>
              </button>
            }
          </div>
        }
      </div>

      <div class="panel">
        <div class="panel-head">
          <h2>Salud del catálogo</h2>
        </div>
        <div class="health-list">
          <div class="health-row">
            <span><i class="bi bi-globe2"></i> Contenido publicado</span>
            <strong>{{ counts().points + counts().houses + counts().routes }}</strong>
          </div>
          <div class="health-row">
            <span><i class="bi bi-check2-circle"></i> Reportes resueltos</span>
            <strong>{{ counts().resolved }}</strong>
          </div>
          <div class="health-row">
            <span><i class="bi bi-people"></i> Usuarios activos</span>
            <strong>{{ counts().users }}</strong>
          </div>
          <div class="health-note">
            <i class="bi bi-lightbulb"></i>
            <p>
              Un recorrido solo puede publicarse con dos paradas o más. Revisa la pestaña
              Contenido antes de la entrega.
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AdminOverviewComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly goTo = output<AdminTab>();
  readonly loading = signal(true);
  readonly recent = signal<CitizenReport[]>([]);
  readonly counts = signal({
    points: 0,
    houses: 0,
    routes: 0,
    pending: 0,
    resolved: 0,
    users: 0
  });

  readonly reportCategory = reportCategory;
  readonly reportStatusLabel = reportStatusLabel;
  readonly formatDate = formatDate;

  ngOnInit(): void {
    forkJoin({
      points: this.catalog.points({ limit: 1 }),
      houses: this.catalog.houses({ limit: 1 }),
      routes: this.catalog.routes({ limit: 1 }),
      pending: this.catalog.reports({ limit: 1, reportStatus: 'pending' }),
      resolved: this.catalog.reports({ limit: 1, reportStatus: 'resolved' }),
      recent: this.catalog.reports({ limit: 5 }),
      users: this.catalog.users({ limit: 1 })
    }).subscribe({
      next: (result) => {
        this.counts.set({
          points: result.points.total,
          houses: result.houses.total,
          routes: result.routes.total,
          pending: result.pending.total + result.recent.items.filter((item) => item.reportStatus === 'reviewing').length,
          resolved: result.resolved.total,
          users: result.users.total
        });
        this.recent.set(result.recent.items);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toast.error(readableError(error));
      }
    });
  }

  statusClass(value?: string): string {
    if (value === 'resolved') return 'status-resolved';
    if (value === 'reviewing') return 'status-reviewing';
    if (value === 'rejected') return 'status-rejected';
    return 'status-pending';
  }
}
