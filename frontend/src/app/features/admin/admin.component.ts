import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { AdminOverviewComponent } from './admin-overview.component';
import { AdminContentComponent } from './admin-content.component';
import { AdminReportsComponent } from './admin-reports.component';
import { AdminUsersComponent } from './admin-users.component';

type Tab = 'overview' | 'content' | 'reports' | 'users';

@Component({
  selector: 'app-admin',
  imports: [RouterLink, AdminOverviewComponent, AdminContentComponent, AdminReportsComponent, AdminUsersComponent],
  templateUrl: './admin.component.html'
})
export class AdminComponent {
  readonly auth = inject(AuthService);
  readonly tab = signal<Tab>('overview');

  readonly tabs: Array<{ id: Tab; label: string; icon: string }> = [
    { id: 'overview', label: 'Resumen', icon: 'bi-grid-1x2' },
    { id: 'content', label: 'Contenido', icon: 'bi-collection' },
    { id: 'reports', label: 'Reportes', icon: 'bi-clipboard-data' },
    { id: 'users', label: 'Usuarios', icon: 'bi-people' }
  ];

  setTab(tab: Tab): void {
    this.tab.set(tab);
  }
}
