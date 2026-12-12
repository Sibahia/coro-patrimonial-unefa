import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-catalog-card',
  imports: [RouterLink],
  template: `
    <article class="catalog-card" [class.is-featured]="featured()">
      <a class="card-media" [routerLink]="url()" [attr.aria-label]="'Abrir ' + title()">
        @if (image()) {
          <img [src]="image()" [alt]="title()" loading="lazy" />
        } @else {
          <span class="card-placeholder" [style.background]="gradient()">
            <i class="bi" [class]="icon()"></i>
          </span>
        }
        @if (badge()) {
          <span class="card-badge">{{ badge() }}</span>
        }
      </a>
      <div class="card-body">
        @if (kicker()) {
          <p class="card-kicker">{{ kicker() }}</p>
        }
        <h3><a [routerLink]="url()">{{ title() }}</a></h3>
        @if (description()) {
          <p class="card-description">{{ description() }}</p>
        }
        @if (meta().length) {
          <ul class="card-meta">
            @for (item of meta(); track item) {
              <li><i class="bi bi-dot"></i>{{ item }}</li>
            }
          </ul>
        }
        <a class="card-link" [routerLink]="url()">Explorar <i class="bi bi-arrow-right"></i></a>
      </div>
    </article>
  `
})
export class CatalogCardComponent {
  readonly title = input.required<string>();
  readonly url = input.required<string>();
  readonly kicker = input('');
  readonly description = input('');
  readonly image = input<string | null | undefined>(null);
  readonly badge = input('');
  readonly meta = input<string[]>([]);
  readonly icon = input('bi-geo-alt');
  readonly kind = input<'poi' | 'house' | 'route'>('poi');
  readonly featured = input(false);

  gradient(): string {
    if (this.kind() === 'house') return 'linear-gradient(145deg, #b1791f, #7a4f12)';
    if (this.kind() === 'route') return 'linear-gradient(145deg, #2f6b62, #1d453f)';
    return 'linear-gradient(145deg, #a8432f, #6d2418)';
  }
}
