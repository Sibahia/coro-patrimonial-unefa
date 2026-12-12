import { Routes } from '@angular/router';
import { adminGuard, editorGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'Coro Patrimonial IA · Guía inteligente del Centro Histórico',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent)
  },
  {
    path: 'mapa',
    title: 'Mapa interactivo · Coro Patrimonial IA',
    loadComponent: () => import('./features/map/map-page.component').then((m) => m.MapPageComponent)
  },
  {
    path: 'puntos-de-interes',
    title: 'Puntos de interés · Coro Patrimonial IA',
    loadComponent: () =>
      import('./features/pois/poi-list.component').then((m) => m.PoiListComponent)
  },
  {
    path: 'puntos-de-interes/:slug',
    title: 'Ficha de lugar · Coro Patrimonial IA',
    loadComponent: () =>
      import('./features/pois/poi-detail.component').then((m) => m.PoiDetailComponent)
  },
  {
    path: 'casonas',
    title: 'Casonas patrimoniales · Coro Patrimonial IA',
    loadComponent: () =>
      import('./features/houses/house-list.component').then((m) => m.HouseListComponent)
  },
  {
    path: 'casonas/:slug',
    title: 'Ficha de casona · Coro Patrimonial IA',
    loadComponent: () =>
      import('./features/houses/house-detail.component').then((m) => m.HouseDetailComponent)
  },
  {
    path: 'recorridos',
    title: 'Recorridos sugeridos · Coro Patrimonial IA',
    loadComponent: () =>
      import('./features/routes/route-list.component').then((m) => m.RouteListComponent)
  },
  {
    path: 'recorridos/:slug',
    title: 'Detalle del recorrido · Coro Patrimonial IA',
    loadComponent: () =>
      import('./features/routes/route-detail.component').then((m) => m.RouteDetailComponent)
  },
  {
    path: 'reportes',
    title: 'Reportes ciudadanos · Coro Patrimonial IA',
    loadComponent: () =>
      import('./features/reports/reports-page.component').then((m) => m.ReportsPageComponent)
  },
  {
    path: 'guia',
    title: 'Guía turístico IA · Coro Patrimonial IA',
    loadComponent: () =>
      import('./features/guide/guide-chat.component').then((m) => m.GuideChatComponent)
  },
  {
    path: 'login',
    title: 'Ingresar · Coro Patrimonial IA',
    loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'admin',
    title: 'Panel de gestión · Coro Patrimonial IA',
    canActivate: [editorGuard],
    loadComponent: () => import('./features/admin/admin.component').then((m) => m.AdminComponent)
  },
  {
    path: '**',
    title: 'Página no encontrada · Coro Patrimonial IA',
    loadComponent: () => import('./shared/not-found.component').then((m) => m.NotFoundComponent)
  }
];

export { adminGuard };
