import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" routerLink="/" aria-label="Coro Patrimonial IA, ir al inicio">
          <span class="brand-mark" aria-hidden="true">
            <span class="brand-arch"></span>
            <span class="brand-initial">C</span>
          </span>
          <span class="brand-text">
            <strong>Coro Patrimonial</strong>
            <small>Guía inteligente · Falcón</small>
          </span>
        </a>

        <button
          class="menu-toggle"
          type="button"
          [attr.aria-expanded]="open()"
          aria-label="Abrir menú de navegación"
          (click)="open.set(!open())"
        >
          <i class="bi" [class.bi-list]="!open()" [class.bi-x-lg]="open()"></i>
        </button>

        <nav class="main-nav" [class.is-open]="open()" aria-label="Navegación principal">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="close()">Inicio</a>
          <a routerLink="/mapa" routerLinkActive="active" (click)="close()">Mapa</a>
          <a routerLink="/puntos-de-interes" routerLinkActive="active" (click)="close()">Lugares</a>
          <a routerLink="/casonas" routerLinkActive="active" (click)="close()">Casonas</a>
          <a routerLink="/recorridos" routerLinkActive="active" (click)="close()">Recorridos</a>
          <a routerLink="/reportes" routerLinkActive="active" (click)="close()">Reportes</a>
          <a routerLink="/guia" routerLinkActive="active" class="nav-guide" (click)="close()">
            <i class="bi bi-stars"></i> Guía IA
          </a>

          <span class="nav-divider" aria-hidden="true"></span>

          @if (auth.user(); as user) {
            @if (auth.isEditor()) {
              <a routerLink="/admin" routerLinkActive="active" class="nav-admin" (click)="close()">
                <i class="bi bi-sliders"></i> Panel
              </a>
            }
            <button class="btn-ghost" type="button" (click)="logout()" title="Cerrar sesión">
              <i class="bi bi-box-arrow-right"></i>
              <span>{{ user.name.split(' ')[0] }}</span>
            </button>
          } @else {
            <a routerLink="/login" routerLinkActive="active" class="btn-ghost" (click)="close()">
              <i class="bi bi-person-circle"></i> Ingresar
            </a>
          }
        </nav>
      </div>
    </header>
  `
})
export class HeaderComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly open = signal(false);

  close(): void {
    this.open.set(false);
  }

  logout(): void {
    this.auth.logout();
    this.close();
    this.router.navigateByUrl('/');
  }
}
