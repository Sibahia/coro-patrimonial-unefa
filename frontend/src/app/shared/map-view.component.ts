import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  input,
  output,
  viewChild
} from '@angular/core';
import * as L from 'leaflet';

export type MarkerKind = 'poi' | 'house' | 'route' | 'report';

export interface MapMarker {
  id: string;
  kind: MarkerKind;
  title: string;
  subtitle?: string;
  coordinates: [number, number];
  url?: string;
}

const STYLES: Record<MarkerKind, { color: string; icon: string; label: string }> = {
  poi: { color: '#a8432f', icon: 'bi-geo-alt-fill', label: 'Punto de interés' },
  house: { color: '#b1791f', icon: 'bi-house-heart-fill', label: 'Casona' },
  route: { color: '#2f6b62', icon: 'bi-signpost-split-fill', label: 'Recorrido' },
  report: { color: '#3d5a80', icon: 'bi-exclamation-diamond-fill', label: 'Reporte' }
};

@Component({
  selector: 'app-map-view',
  template: `
    <div class="map-frame" [style.height]="height()">
      <div #host class="map-canvas" role="application" aria-label="Mapa interactivo del Centro Histórico de Coro"></div>
    </div>
  `,
  styles: [
    `
      .map-frame {
        position: relative;
        width: 100%;
        border-radius: inherit;
        overflow: hidden;
      }
      .map-canvas {
        height: 100%;
        width: 100%;
        background: #e9e0d2;
      }
      :host ::ng-deep .leaflet-container {
        font-family: inherit;
      }
      :host ::ng-deep .leaflet-popup-content-wrapper {
        border-radius: 14px;
        box-shadow: 0 18px 40px rgba(36, 26, 22, 0.22);
      }
      :host ::ng-deep .leaflet-popup-content {
        margin: 14px 16px;
        font-size: 0.92rem;
      }
      :host ::ng-deep .map-pin {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: 50% 50% 50% 8px;
        transform: rotate(-45deg);
        color: #fff;
        border: 2px solid rgba(255, 255, 255, 0.92);
        box-shadow: 0 8px 18px rgba(36, 26, 22, 0.28);
      }
      :host ::ng-deep .map-pin i {
        transform: rotate(45deg);
        font-size: 0.95rem;
      }
      :host ::ng-deep .leaflet-bar a {
        color: #3a2b24;
      }
    `
  ]
})
export class MapView implements AfterViewInit, OnDestroy {
  readonly markers = input<MapMarker[]>([]);
  readonly height = input('440px');
  readonly center = input<[number, number]>([11.4055, -69.677]);
  readonly zoom = input(15);
  readonly interactive = input(true);
  readonly markerSelected = output<MapMarker>();
  readonly mapClicked = output<[number, number]>();

  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private map?: L.Map;
  private layer?: L.LayerGroup;
  private ready = false;

  constructor() {
    effect(() => {
      const markers = this.markers();
      if (this.ready) this.render(markers);
    });
  }

  ngAfterViewInit(): void {
    this.map = L.map(this.host().nativeElement, {
      center: this.center(),
      zoom: this.zoom(),
      zoomControl: this.interactive(),
      dragging: this.interactive(),
      scrollWheelZoom: this.interactive(),
      doubleClickZoom: this.interactive(),
      boxZoom: this.interactive(),
      keyboard: this.interactive(),
      attributionControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap · Centro Histórico de Coro'
    }).addTo(this.map);

    this.layer = L.layerGroup().addTo(this.map);
    this.ready = true;
    this.render(this.markers());

    this.map.on('click', (event: L.LeafletMouseEvent) => {
      this.mapClicked.emit([event.latlng.lng, event.latlng.lat]);
    });

    setTimeout(() => this.map?.invalidateSize(), 120);
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.map = undefined;
  }

  private render(markers: MapMarker[]): void {
    if (!this.map || !this.layer) return;
    this.layer.clearLayers();

    const bounds: L.LatLngExpression[] = [];

    for (const marker of markers) {
      const [lng, lat] = marker.coordinates;
      if (typeof lng !== 'number' || typeof lat !== 'number') continue;
      const style = STYLES[marker.kind];
      const icon = L.divIcon({
        className: '',
        html: `<div class="map-pin" style="background:${style.color}"><i class="bi ${style.icon}"></i></div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -30]
      });

      const link = marker.url
        ? `<a class="map-popup-link" href="${marker.url}">Ver ficha completa →</a>`
        : '';
      const subtitle = marker.subtitle
        ? `<div style="color:#7a675c;font-size:.78rem;text-transform:uppercase;letter-spacing:.08em">${marker.subtitle}</div>`
        : '';

      const instance = L.marker([lat, lng], { icon, title: marker.title })
        .addTo(this.layer)
        .bindPopup(
          `<strong style="display:block;font-size:1rem;margin-bottom:2px">${marker.title}</strong>${subtitle}${link}`
        );

      instance.on('click', () => this.markerSelected.emit(marker));
      bounds.push([lat, lng]);
    }

    if (bounds.length > 1) {
      this.map.fitBounds(L.latLngBounds(bounds), { padding: [40, 40], maxZoom: 17 });
    }
  }
}
