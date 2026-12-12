import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <div class="brand brand-dark">
            <span class="brand-mark" aria-hidden="true">
              <span class="brand-arch"></span>
              <span class="brand-initial">C</span>
            </span>
            <span class="brand-text">
              <strong>Coro Patrimonial</strong>
              <small>Guía inteligente · Falcón</small>
            </span>
          </div>
          <p>
            Plataforma de interpretación patrimonial del Centro Histórico de Coro,
            declarado Patrimonio Mundial por la UNESCO en 1993.
          </p>
        </div>

        <div>
          <h3>Explorar</h3>
          <a routerLink="/mapa">Mapa interactivo</a>
          <a routerLink="/puntos-de-interes">Puntos de interés</a>
          <a routerLink="/casonas">Casonas patrimoniales</a>
          <a routerLink="/recorridos">Recorridos sugeridos</a>
        </div>

        <div>
          <h3>Participa</h3>
          <a routerLink="/reportes">Reportar una incidencia</a>
          <a routerLink="/guia">Conversar con el guía IA</a>
          <a routerLink="/login">Acceso institucional</a>
        </div>

        <div>
          <h3>Proyecto</h3>
          <p class="footer-meta">FalconnSync · Coro Patrimonial Inteligente</p>
          <p class="footer-meta">UNEFA · Proyecto académico 2026</p>
          <p class="footer-meta">Node.js 26 · Angular 22 · MongoDB</p>
        </div>
      </div>

      <div class="container footer-bottom">
        <span>© {{ year }} Coro Patrimonial IA. Contenido con fines educativos y turísticos.</span>
        <span>Hecho en Coro, estado Falcón, Venezuela.</span>
      </div>
    </footer>
  `
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
