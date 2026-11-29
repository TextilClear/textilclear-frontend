import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/landing/landing.component').then((m) => m.LandingComponent)
  },
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'auth/register',
    loadComponent: () => import('./features/auth/register.component').then((m) => m.RegisterComponent)
  },
  {
    path: '',
    component: ShellComponent,
    children: [
      {
        path: 'dashboard',
        canActivate: [authGuard, roleGuard(['FABRICANTE', 'COMPRADOR', 'ADMIN'])],
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent)
      },
      {
        path: 'catalogo',
        loadComponent: () => import('./features/catalogo/catalogo.component').then((m) => m.CatalogoComponent)
      },
      {
        path: 'ofertas-relampago',
        loadComponent: () => import('./features/ofertas/ofertas.component').then((m) => m.OfertasComponent)
      },
      {
        path: 'publicar-lote',
        canActivate: [authGuard, roleGuard(['FABRICANTE', 'ADMIN'])],
        loadComponent: () => import('./features/publicar-lote/publicar-lote.component').then((m) => m.PublicarLoteComponent)
      },
      {
        path: 'mis-lotes',
        canActivate: [authGuard, roleGuard(['FABRICANTE', 'ADMIN'])],
        loadComponent: () => import('./features/mis-lotes/mis-lotes.component').then((m) => m.MisLotesComponent)
      },
      {
        path: 'pedidos',
        canActivate: [authGuard, roleGuard(['COMPRADOR', 'FABRICANTE', 'ADMIN'])],
        loadComponent: () => import('./features/pedidos/pedidos.component').then((m) => m.PedidosComponent)
      },
      {
        path: 'logistica',
        canActivate: [authGuard],
        loadComponent: () => import('./features/logistica/logistica.component').then((m) => m.LogisticaComponent)
      },
      {
        path: 'verificacion',
        canActivate: [authGuard, roleGuard(['FABRICANTE', 'ADMIN'])],
        loadComponent: () => import('./features/verificacion/verificacion.component').then((m) => m.VerificacionComponent)
      },
      {
        path: 'resenas',
        loadComponent: () => import('./features/resenas/resenas.component').then((m) => m.ResenasComponent)
      },
      {
        path: 'reportes',
        canActivate: [authGuard, roleGuard(['FABRICANTE', 'ADMIN'])],
        loadComponent: () => import('./features/reportes/reportes.component').then((m) => m.ReportesComponent)
      },
      {
        path: 'notificaciones',
        canActivate: [authGuard],
        loadComponent: () => import('./features/notificaciones/notificaciones.component').then((m) => m.NotificacionesComponent)
      },
      {
        path: 'auditoria',
        canActivate: [authGuard, roleGuard(['ADMIN'])],
        loadComponent: () => import('./features/auditoria/auditoria.component').then((m) => m.AuditoriaComponent)
      },
      {
        path: 'integraciones',
        canActivate: [authGuard, roleGuard(['ADMIN', 'FABRICANTE', 'CONDUCTOR'])],
        loadComponent: () => import('./features/integraciones/integraciones.component').then((m) => m.IntegracionesComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
