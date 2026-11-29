import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { Lote } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-mis-lotes',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatTabsModule, MatButtonModule, MatIconModule, MatSnackBarModule, MatPaginatorModule],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Mis Lotes y Ventas</h1>
          <p>Gestiona tus publicaciones activas, ofertas relampago e historial de sobrestock vendido</p>
        </div>
        <a mat-flat-button class="tc-btn-primary" routerLink="/publicar-lote">
          <mat-icon>add_box</mat-icon> Nuevo Lote
        </a>
      </div>

      <mat-card class="tc-card" style="padding:14px;">
        <mat-tab-group>
          <mat-tab [label]="'Publicaciones Activas (' + activos().length + ')'">
            <div class="tab-grid">
              @for (l of activosPaginados(); track l.id) {
                <div class="item-card">
                  <div class="item-top">
                    <span class="tc-pill" [ngClass]="l.estado === 'DISPONIBLE' ? 'green' : 'amber'">{{ l.estado }}</span>
                    @if (l.ofertaActiva && !l.ofertaActiva.estaExpirada) {
                      <span class="tc-pill orange"><mat-icon>bolt</mat-icon> -{{ l.ofertaActiva.porcentajeDescuento }}%</span>
                    }
                  </div>
                  <h3>{{ l.titulo }}</h3>
                  <p>{{ l.material }} · {{ l.cantidad }} u. · {{ i18n.formatMoney(l.precioUnitario) }}/u</p>
                  <div class="item-total">Total lote: <strong>{{ i18n.formatMoney(l.precioTotal) }}</strong></div>
                  <div class="item-actions">
                    @if (l.estado === 'DISPONIBLE' && !l.ofertaActiva) {
                      <button mat-flat-button class="tc-btn-primary" (click)="activarRelampago(l)">
                        <mat-icon>bolt</mat-icon> Activar -20% (48h)
                      </button>
                    }
                    <button mat-stroked-button (click)="togglePausa(l)">
                      {{ l.estado === 'PAUSADO' ? 'Reactivar' : 'Pausar' }}
                    </button>
                  </div>
                </div>
              } @empty {
                <div class="tc-empty" style="grid-column:1/-1;">
                  <mat-icon>inventory_2</mat-icon>
                  <p>No tienes lotes activos publicados.</p>
                </div>
              }
            </div>
            @if (activos().length > 0) {
              <mat-paginator
                class="tc-paginator"
                [length]="activos().length"
                [pageSize]="actSize()"
                [pageIndex]="actPage()"
                [pageSizeOptions]="[6, 12, 24]"
                showFirstLastButtons
                (page)="onActPage($event)">
              </mat-paginator>
            }
          </mat-tab>

          <mat-tab [label]="'Reservados y Vendidos (' + cerrados().length + ')'">
            <div class="tab-grid">
              @for (l of cerradosPaginados(); track l.id) {
                <div class="item-card sold">
                  <span class="tc-pill" [ngClass]="l.estado === 'VENDIDO' ? 'indigo' : 'amber'">{{ l.estado }}</span>
                  <h3>{{ l.titulo }}</h3>
                  <p>{{ l.material }} · {{ l.cantidad }} unidades liquidadas</p>
                  <div class="item-total">Ingreso: <strong>{{ i18n.formatMoney(l.precioTotal) }}</strong></div>
                </div>
              } @empty {
                <div class="tc-empty" style="grid-column:1/-1;">
                  <mat-icon>sell</mat-icon>
                  <p>Aun no registras lotes vendidos o reservados.</p>
                </div>
              }
            </div>
            @if (cerrados().length > 0) {
              <mat-paginator
                class="tc-paginator"
                [length]="cerrados().length"
                [pageSize]="cerSize()"
                [pageIndex]="cerPage()"
                [pageSizeOptions]="[6, 12, 24]"
                showFirstLastButtons
                (page)="onCerPage($event)">
              </mat-paginator>
            }
          </mat-tab>
        </mat-tab-group>
      </mat-card>
    </div>
  `,
  styles: [`
    .tab-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; padding: 18px 6px; }
    .item-card {
      padding: 18px; border-radius: 12px; border: 1px solid var(--tc-border);
      background: #fff; display: flex; flex-direction: column; gap: 8px;
    }
    .item-card.sold { border-left: 4px solid var(--tc-indigo); background: #fafbfe; }
    .item-top { display: flex; justify-content: space-between; align-items: center; }
    .item-card h3 { margin: 0; font-size: 15px; }
    .item-card p { margin: 0; font-size: 12.5px; color: var(--tc-muted); }
    .item-total { font-size: 14px; color: var(--tc-indigo); margin-top: 4px; }
    .item-actions { display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
  `]
})
export class MisLotesComponent implements OnInit {
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly snack = inject(MatSnackBar);

  readonly lotes = signal<Lote[]>([]);
  readonly activos = computed(() => this.lotes().filter((l) => l.estado === 'DISPONIBLE' || l.estado === 'PAUSADO'));
  readonly cerrados = computed(() => this.lotes().filter((l) => l.estado === 'RESERVADO' || l.estado === 'VENDIDO'));
  readonly actPage = signal(0);
  readonly actSize = signal(6);
  readonly cerPage = signal(0);
  readonly cerSize = signal(6);
  readonly activosPaginados = computed(() => {
    const start = this.actPage() * this.actSize();
    return this.activos().slice(start, start + this.actSize());
  });
  readonly cerradosPaginados = computed(() => {
    const start = this.cerPage() * this.cerSize();
    return this.cerrados().slice(start, start + this.cerSize());
  });

  onActPage(ev: PageEvent): void {
    this.actPage.set(ev.pageIndex);
    this.actSize.set(ev.pageSize);
  }

  onCerPage(ev: PageEvent): void {
    this.cerPage.set(ev.pageIndex);
    this.cerSize.set(ev.pageSize);
  }

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    const req = this.auth.role() === 'ADMIN'
      ? this.api.listarLotes()
      : this.api.listarLotesPorFabricante(this.auth.userId()!);
    req.subscribe({ next: (d) => this.lotes.set(d) });
  }

  activarRelampago(l: Lote): void {
    this.api.activarOferta(l.id, 20, 48).subscribe({
      next: () => {
        this.snack.open('Oferta Relampago -20% activada por 48h y notificaciones enviadas', 'OK', { duration: 4000 });
        this.cargar();
      },
      error: (err) => this.snack.open(err.error?.message || 'Error al activar oferta', 'OK', { duration: 3500 })
    });
  }

  togglePausa(l: Lote): void {
    const nuevo = l.estado === 'PAUSADO' ? 'DISPONIBLE' : 'PAUSADO';
    this.api.cambiarEstadoLote(l.id, nuevo).subscribe({
      next: () => {
        this.snack.open(`Estado cambiado a ${nuevo}`, 'OK', { duration: 2500 });
        this.cargar();
      }
    });
  }
}
