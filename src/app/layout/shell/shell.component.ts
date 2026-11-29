import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { ApiService } from '../../core/services/api.service';
import { TermsDialogComponent } from '../terms-dialog/terms-dialog.component';

interface NavItem {
  labelKey: string;
  icon: string;
  route: string;
  roles?: string[];
  publicAllowed?: boolean;
  exact?: boolean;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatBadgeModule,
    MatMenuModule,
    MatTooltipModule,
    MatDividerModule,
    MatDialogModule
  ],
  template: `
    <mat-sidenav-container class="shell-container">
      <mat-sidenav
        #drawer
        class="shell-sidenav"
        [mode]="isMobile() ? 'over' : 'side'"
        [opened]="!isMobile()"
        [autoFocus]="false"
        role="navigation"
        aria-label="Menu lateral de TextilClear">

        <div class="sidenav-brand">
          <a routerLink="/" class="brand-logo" tabindex="-1">
            <span class="brand-mark"><mat-icon>checkroom</mat-icon></span>
            <span>Textil<span class="accent">Clear</span></span>
          </a>
          @if (auth.currentUser(); as user) {
            <span class="role-chip">{{ user.rol }}</span>
          }
        </div>

        <div class="nav-group-label">PLATAFORMA</div>
        <mat-nav-list class="nav-list">
          <a mat-list-item routerLink="/" [routerLinkActiveOptions]="{ exact: true }" routerLinkActive="active-link" (click)="isMobile() && drawer.close()">
            <mat-icon matListItemIcon>home</mat-icon>
            <span matListItemTitle>{{ i18n.t('nav.home') }}</span>
          </a>

          @for (item of visibleNavItems(); track item.route) {
            <a
              mat-list-item
              [routerLink]="item.route"
              routerLinkActive="active-link"
              (click)="isMobile() && drawer.close()"
              [attr.aria-label]="i18n.t(item.labelKey)">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ i18n.t(item.labelKey) }}</span>
            </a>
          }
        </mat-nav-list>

        <div class="sidenav-footer">
          @if (auth.currentUser(); as user) {
            <div class="user-pill">
              <div class="user-avatar">{{ (user.nombreVisible || user.correo).charAt(0).toUpperCase() }}</div>
              <div class="user-meta">
                <strong>{{ user.nombreVisible || user.correo }}</strong>
                <small>{{ user.correo }}</small>
              </div>
            </div>
            <button mat-stroked-button class="logout-btn" (click)="auth.logout()" aria-label="Cerrar sesion">
              <mat-icon>logout</mat-icon>
              {{ i18n.t('nav.logout') }}
            </button>
          } @else {
            <div class="guest-cta">
              <p>Accede a compras Escrow, IA de precios y reportes PDF</p>
              <a mat-flat-button class="tc-btn-primary" routerLink="/auth/login" style="width:100%;">
                <mat-icon>login</mat-icon>
                {{ i18n.t('nav.login') }}
              </a>
              <a mat-stroked-button class="logout-btn" routerLink="/auth/register" style="width:100%;">
                {{ i18n.t('nav.register') }}
              </a>
            </div>
          }
        </div>
      </mat-sidenav>

      <mat-sidenav-content class="shell-content">
        <mat-toolbar class="shell-toolbar" role="banner">
          <button mat-icon-button (click)="drawer.toggle()" aria-label="Alternar menu lateral">
            <mat-icon>menu</mat-icon>
          </button>

          <a routerLink="/" class="toolbar-brand">
            <span class="tb-name">Textil<span class="tb-accent">Clear</span></span>
            <small class="hide-xs">Marketplace Textil B2B Lima</small>
          </a>

          <span class="spacer"></span>

          <button
            mat-stroked-button
            class="pill-toggle"
            (click)="i18n.toggleCurrency()"
            matTooltip="Cambiar moneda (Tipo de cambio en vivo Open ExchangeRate API)"
            aria-label="Cambiar moneda PEN o USD">
            <mat-icon>currency_exchange</mat-icon>
            {{ i18n.currency() }}
          </button>

          <button
            mat-stroked-button
            class="pill-toggle"
            (click)="i18n.toggleLang()"
            matTooltip="Cambiar idioma (es-419 / en-US)"
            aria-label="Cambiar idioma">
            <mat-icon>translate</mat-icon>
            {{ i18n.lang().toUpperCase() }}
          </button>

          @if (auth.isAuthenticated()) {
            <a mat-icon-button routerLink="/notificaciones" aria-label="Ver notificaciones" matTooltip="Notificaciones">
              <mat-icon [matBadge]="unreadCount() > 0 ? unreadCount() : null" matBadgeColor="warn" aria-hidden="false">
                notifications
              </mat-icon>
            </a>
          }

          @if (auth.currentUser(); as user) {
            <button mat-button [matMenuTriggerFor]="userMenu" class="user-menu-btn">
              <span class="mini-avatar">{{ (user.nombreVisible || user.correo).charAt(0).toUpperCase() }}</span>
              <span class="hide-xs">{{ user.nombreVisible || user.correo }}</span>
              <mat-icon>expand_more</mat-icon>
            </button>
            <mat-menu #userMenu="matMenu">
              <div class="menu-header">
                <strong>{{ user.nombreVisible }}</strong>
                <small>{{ user.rol }} · {{ user.correo }}</small>
              </div>
              <mat-divider></mat-divider>
              <button mat-menu-item routerLink="/">
                <mat-icon>home</mat-icon>
                <span>Volver al Inicio</span>
              </button>
              <button mat-menu-item routerLink="/notificaciones">
                <mat-icon>tune</mat-icon>
                <span>Preferencias y Alertas</span>
              </button>
              @if (user.rol === 'FABRICANTE' || user.rol === 'ADMIN') {
                <button mat-menu-item routerLink="/verificacion">
                  <mat-icon>verified_user</mat-icon>
                  <span>Verificacion RUC</span>
                </button>
              }
              <button mat-menu-item (click)="openTerms()">
                <mat-icon>gavel</mat-icon>
                <span>Terminos y Etica</span>
              </button>
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="auth.logout()">
                <mat-icon color="warn">logout</mat-icon>
                <span>{{ i18n.t('nav.logout') }}</span>
              </button>
            </mat-menu>
          } @else {
            <a mat-stroked-button class="pill-toggle hide-xs" routerLink="/auth/register">
              {{ i18n.t('nav.register') }}
            </a>
            <a mat-flat-button class="tc-btn-primary" routerLink="/auth/login">
              {{ i18n.t('nav.login') }}
            </a>
          }
        </mat-toolbar>

        <main class="shell-main" id="main-content" role="main">
          <router-outlet></router-outlet>
        </main>

        <footer class="shell-footer" role="contentinfo">
          <span>{{ i18n.t('footer.rights') }}</span>
          <div class="footer-links">
            <a routerLink="/">Inicio</a>
            <span>·</span>
            <a routerLink="/catalogo">Catalogo</a>
            <span>·</span>
            <button type="button" class="terms-btn" (click)="openTerms()">
              {{ i18n.t('footer.terms') }}
            </button>
          </div>
        </footer>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .shell-container { min-height: 100vh; background: var(--tc-bg); }
    .shell-sidenav {
      width: 268px;
      background: linear-gradient(175deg, #192350 0%, #24316b 55%, #1f2b5e 100%);
      color: #ffffff;
      border-right: none;
      box-shadow: 4px 0 24px rgba(17, 24, 58, 0.16);
    }
    ::ng-deep .shell-sidenav .mat-drawer-inner-container {
      display: flex;
      flex-direction: column;
      padding: 20px 14px 18px;
    }
    .sidenav-brand {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 8px 18px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      margin-bottom: 14px;
    }
    .brand-logo {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #fff;
      text-decoration: none;
      font-family: 'Poppins', sans-serif;
      font-weight: 800;
      font-size: 18px;
      letter-spacing: -0.4px;
      white-space: nowrap;
    }
    .brand-mark {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background: linear-gradient(135deg, #e96840 0%, #f3825c 100%);
      display: grid;
      place-items: center;
      color: #fff;
      box-shadow: 0 4px 12px rgba(233, 104, 64, 0.35);
      flex-shrink: 0;
    }
    .brand-mark mat-icon { font-size: 19px; width: 19px; height: 19px; }
    .brand-logo .accent { color: #f58059; }
    .role-chip {
      padding: 3px 7px;
      border-radius: 999px;
      background: rgba(233, 104, 64, 0.22);
      border: 1px solid rgba(233, 104, 64, 0.55);
      color: #ffd7ca;
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 0.5px;
      white-space: nowrap;
    }
    .nav-group-label {
      padding: 0 12px 6px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1.4px;
      color: rgba(196, 208, 245, 0.55);
    }
    .nav-list { flex: 1; padding-top: 2px; }
    .nav-list a {
      border-radius: 11px;
      margin-bottom: 4px;
      height: 44px;
      transition: background 0.18s ease, transform 0.18s ease;
    }
    .nav-list a:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    .nav-list a.active-link {
      background: linear-gradient(90deg, #e96840 0%, #f17c57 100%) !important;
      box-shadow: 0 6px 16px rgba(233, 104, 64, 0.32);
    }
    .nav-list a.active-link mat-icon { color: #ffffff !important; }
    .sidenav-footer {
      margin-top: auto;
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .guest-cta {
      padding: 12px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .guest-cta p {
      margin: 0 0 4px;
      font-size: 11.5px;
      line-height: 1.45;
      color: rgba(226, 232, 250, 0.85);
    }
    .user-pill {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .user-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--tc-orange);
      display: grid;
      place-items: center;
      font-weight: 800;
      flex-shrink: 0;
    }
    .user-meta { overflow: hidden; }
    .user-meta strong, .user-meta small {
      display: block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .user-meta strong { font-size: 12.5px; color: #fff; }
    .user-meta small { font-size: 10.5px; color: rgba(255, 255, 255, 0.65); }
    .logout-btn {
      color: #ffffff !important;
      border-color: rgba(255, 255, 255, 0.28) !important;
      border-radius: 10px !important;
      width: 100%;
    }
    .shell-content { display: flex; flex-direction: column; min-height: 100vh; }
    .shell-toolbar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--tc-border);
      color: var(--tc-indigo-deep);
      gap: 8px;
      height: 66px;
    }
    .toolbar-brand {
      text-decoration: none;
      font-family: 'Poppins', sans-serif;
      font-weight: 800;
      font-size: 18px;
      color: var(--tc-indigo-deep);
      display: inline-flex;
      align-items: baseline;
      gap: 8px;
    }
    .toolbar-brand .tb-accent { color: var(--tc-orange); }
    .toolbar-brand small {
      font-family: 'Inter', sans-serif;
      font-weight: 500;
      font-size: 12px;
      color: var(--tc-muted);
    }
    .spacer { flex: 1; }
    .pill-toggle {
      height: 36px;
      border-radius: 10px !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      color: var(--tc-indigo-deep) !important;
      border-color: var(--tc-border) !important;
      background: #f8f9fd;
    }
    .user-menu-btn {
      color: var(--tc-indigo-deep) !important;
      font-weight: 600;
      border-radius: 999px !important;
      padding: 4px 10px 4px 6px !important;
      background: var(--tc-indigo-soft);
    }
    .mini-avatar {
      display: inline-grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--tc-indigo);
      color: #fff;
      font-size: 12px;
      font-weight: 700;
      margin-right: 6px;
    }
    .menu-header { padding: 10px 16px; display: flex; flex-direction: column; }
    .menu-header small { color: var(--tc-muted); font-size: 11px; }
    .shell-main { flex: 1; }
    .shell-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 28px;
      background: #ffffff;
      border-top: 1px solid var(--tc-border);
      color: var(--tc-muted);
      font-size: 12px;
    }
    .footer-links { display: flex; align-items: center; gap: 10px; }
    .footer-links a { color: var(--tc-indigo); font-weight: 600; text-decoration: none; }
    .terms-btn {
      background: none;
      border: 0;
      padding: 0;
      color: var(--tc-orange);
      font-weight: 600;
      cursor: pointer;
      text-decoration: underline;
    }
    @media (max-width: 640px) { .hide-xs { display: none; } }
  `]
})
export class ShellComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  private readonly bp = inject(BreakpointObserver);
  private readonly dialog = inject(MatDialog);

  readonly isMobile = signal(false);
  readonly unreadCount = signal(0);

  private readonly allNavItems: NavItem[] = [
    { labelKey: 'nav.dashboard', icon: 'dashboard', route: '/dashboard', roles: ['FABRICANTE', 'COMPRADOR', 'ADMIN'] },
    { labelKey: 'nav.catalog', icon: 'storefront', route: '/catalogo', publicAllowed: true, roles: ['COMPRADOR', 'FABRICANTE', 'ADMIN'] },
    { labelKey: 'nav.flash', icon: 'bolt', route: '/ofertas-relampago', publicAllowed: true, roles: ['COMPRADOR', 'FABRICANTE', 'ADMIN'] },
    { labelKey: 'nav.publish', icon: 'add_box', route: '/publicar-lote', roles: ['FABRICANTE', 'ADMIN'] },
    { labelKey: 'nav.myLots', icon: 'inventory_2', route: '/mis-lotes', roles: ['FABRICANTE', 'ADMIN'] },
    { labelKey: 'nav.orders', icon: 'verified_user', route: '/pedidos', roles: ['COMPRADOR', 'FABRICANTE', 'ADMIN'] },
    { labelKey: 'nav.logistics', icon: 'local_shipping', route: '/logistica' },
    { labelKey: 'nav.verification', icon: 'workspace_premium', route: '/verificacion', roles: ['FABRICANTE', 'ADMIN'] },
    { labelKey: 'nav.reviews', icon: 'star_rate', route: '/resenas', publicAllowed: true },
    { labelKey: 'nav.reports', icon: 'analytics', route: '/reportes', roles: ['FABRICANTE', 'ADMIN'] },
    { labelKey: 'nav.notifications', icon: 'notifications_active', route: '/notificaciones' },
    { labelKey: 'nav.audit', icon: 'fact_check', route: '/auditoria', roles: ['ADMIN'] },
    { labelKey: 'nav.integrations', icon: 'hub', route: '/integraciones', roles: ['ADMIN', 'FABRICANTE', 'CONDUCTOR'] }
  ];

  readonly visibleNavItems = computed(() => {
    const logged = this.auth.isAuthenticated();
    const rol = this.auth.role();
    return this.allNavItems.filter((item) => {
      if (!logged) return !!item.publicAllowed;
      if (!item.roles) return true;
      return rol ? item.roles.includes(rol) : false;
    });
  });

  ngOnInit(): void {
    this.bp.observe([Breakpoints.Handset, Breakpoints.TabletPortrait]).subscribe((res) => {
      this.isMobile.set(res.matches);
    });

    this.api.obtenerTipoCambio().subscribe({
      next: (fx) => this.i18n.setUsdRate(fx.tasaUsd),
      error: () => {}
    });

    const uid = this.auth.userId();
    if (uid) {
      this.api.contarNoLeidas(uid).subscribe({
        next: (r) => this.unreadCount.set(r.noLeidas),
        error: () => {}
      });
    }
  }

  openTerms(): void {
    this.dialog.open(TermsDialogComponent, {
      width: '680px',
      maxWidth: '94vw',
      panelClass: 'tc-legal-dialog-panel'
    });
  }
}
