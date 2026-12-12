import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="section">
      <div class="container narrow center">
        <p class="eyebrow">Error 404</p>
        <h1 class="display">Esta calle no aparece en el mapa</h1>
        <p class="lead">
          La página que buscas no existe o fue movida. Vuelve al centro histórico y sigue explorando.
        </p>
        <div class="actions center-actions">
          <a routerLink="/" class="btn btn-primary">Ir al inicio</a>
          <a routerLink="/mapa" class="btn btn-outline">Abrir el mapa</a>
        </div>
      </div>
    </section>
  `
})
export class NotFoundComponent {}
