import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { Lote } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-escrow-checkout-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title style="display:flex;align-items:center;gap:8px;color:#1b2554;">
      <mat-icon style="color:#2f9d61;">shield</mat-icon>
      Pago Protegido en Custodia (Escrow)
    </h2>
    <mat-dialog-content>
      <div style="background:#f4f6fb;padding:14px;border-radius:12px;margin-bottom:14px;border:1px solid #e3e7f2;">
        <strong>{{ data.lote.titulo }}</strong>
        <p style="margin:4px 0;font-size:12.5px;color:#646e87;">
          {{ data.lote.razonSocialFabricante }} · {{ data.lote.distritoFabricante }} · {{ data.lote.cantidad }} u. ({{ data.lote.material }})
        </p>
        @if (data.lote.ofertaActiva && !data.lote.ofertaActiva.estaExpirada) {
          <span class="tc-pill orange"><mat-icon>bolt</mat-icon> Descuento Relampago -{{ data.lote.ofertaActiva.porcentajeDescuento }}% aplicado</span>
        }
      </div>

      <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:100%;margin-bottom:12px;">
        <mat-label>Direccion de entrega en Lima Metropolitana</mat-label>
        <input matInput [(ngModel)]="direccionEnvio" placeholder="Av. Javier Prado Este 2465, San Borja" required>
      </mat-form-field>

      <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:100%;margin-bottom:14px;">
        <mat-label>Tarifa de envio estimado (S/)</mat-label>
        <input matInput type="number" [(ngModel)]="costoEnvio" min="0">
      </mat-form-field>

      <div style="background:#e7f5ec;border:1px solid #8fc6a7;padding:12px 14px;border-radius:10px;color:#165b36;font-size:12.5px;">
        <strong>Garantia Escrow TextilClear:</strong>
        El total estimado de <strong>S/ {{ totalCalculado().toFixed(2) }}</strong> quedara <strong>RETENIDO</strong> en custodia y solo se liberara al fabricante cuando confirmes la entrega conforme.
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button class="tc-btn-green" [disabled]="!direccionEnvio.trim()" (click)="confirm()">
        <mat-icon>lock</mat-icon> Retener Pago en Custodia
      </button>
    </mat-dialog-actions>
  `
})
export class EscrowCheckoutDialogComponent {
  direccionEnvio = 'Av. Javier Prado Este 2465, San Borja';
  costoEnvio = 20;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { lote: Lote; direccionDefault?: string },
    private readonly ref: MatDialogRef<EscrowCheckoutDialogComponent>
  ) {
    if (data.direccionDefault) this.direccionEnvio = data.direccionDefault;
  }

  totalCalculado(): number {
    const unit = this.data.lote.ofertaActiva && !this.data.lote.ofertaActiva.estaExpirada
      ? this.data.lote.ofertaActiva.precioConDescuento
      : this.data.lote.precioUnitario;
    return unit * this.data.lote.cantidad + Number(this.costoEnvio || 0);
  }

  confirm(): void {
    this.ref.close({ direccionEnvio: this.direccionEnvio.trim(), costoEnvio: Number(this.costoEnvio || 0) });
  }
}

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressBarModule,
    MatPaginatorModule
  ],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Catalogo de Sobrestock Textil</h1>
          <p>Filtra lotes verificados por material, tipo de prenda o tela, distrito en Lima, precio y ofertas relampago</p>
        </div>
        <span class="tc-pill indigo">{{ totalElements() }} lotes disponibles</span>
      </div>

      <!-- Barra de Filtros Compacta y Profesional -->
      <mat-card class="tc-card filter-card">
        <div class="filter-grid">
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Buscar lote o material</mat-label>
            <mat-icon matPrefix>search</mat-icon>
            <input matInput [(ngModel)]="search" (keyup.enter)="buscar()" placeholder="Algodon Pima, Denim...">
          </mat-form-field>

          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Tipo</mat-label>
            <mat-select [(ngModel)]="tipoProducto" (selectionChange)="buscar()">
              <mat-option value="">Todos</mat-option>
              <mat-option value="PRENDA_CONFECCIONADA">Prenda Confeccionada</mat-option>
              <mat-option value="ROLLO_DE_TELA">Rollo de Tela</mat-option>
              <mat-option value="INSUMO_TEXTIL">Insumo Textil</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Distrito Lima</mat-label>
            <mat-select [(ngModel)]="distrito" (selectionChange)="buscar()">
              <mat-option value="">Todo Lima</mat-option>
              <mat-option value="La Victoria">La Victoria (Gamarra)</mat-option>
              <mat-option value="San Juan de Lurigancho">San Juan de Lurigancho</mat-option>
              <mat-option value="Los Olivos">Los Olivos</mat-option>
              <mat-option value="San Borja">San Borja</mat-option>
              <mat-option value="Ate">Ate</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Max. (S/)</mat-label>
            <input matInput type="number" [(ngModel)]="maxPrecio" (keyup.enter)="buscar()" min="1">
          </mat-form-field>

          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Min. u.</mat-label>
            <input matInput type="number" [(ngModel)]="minCantidad" (keyup.enter)="buscar()" min="1">
          </mat-form-field>

          <div class="filter-controls">
            <mat-slide-toggle [(ngModel)]="soloOfertas" (change)="buscar()" color="warn">
              Solo Relampago
            </mat-slide-toggle>
            <div class="btn-pair">
              <button mat-flat-button class="tc-btn-indigo" (click)="buscar()">Filtrar</button>
              <button mat-stroked-button class="clear-btn" (click)="limpiar()">Limpiar</button>
            </div>
          </div>
        </div>
      </mat-card>

      @if (loading()) {
        <mat-progress-bar mode="indeterminate" style="margin-bottom:18px;"></mat-progress-bar>
      }

      @if (!loading() && lotes().length === 0) {
        <div class="tc-empty">
          <mat-icon>search_off</mat-icon>
          <h3>No se encontraron ofertas disponibles con estos filtros</h3>
          <p>Prueba ajustando el material, el rango de precios o el distrito en Lima.</p>
          <button mat-flat-button class="tc-btn-primary" (click)="limpiar()">Ver todos los lotes</button>
        </div>
      }

      <div class="lots-grid">
        @for (lote of lotes(); track lote.id) {
          <mat-card class="tc-card lot-card">
            <div class="lot-media">
              <img
                [src]="lote.imagenes[0] || '/images/prendas.png'"
                (error)="onImgError($event)"
                [alt]="lote.titulo"
                loading="lazy">
              <div class="media-badges">
                @if (lote.ofertaActiva && !lote.ofertaActiva.estaExpirada) {
                  <span class="tc-pill orange"><mat-icon>bolt</mat-icon> -{{ lote.ofertaActiva.porcentajeDescuento }}%</span>
                }
                <span class="tc-pill" [ngClass]="lote.estado === 'DISPONIBLE' ? 'green' : 'amber'">
                  {{ lote.estado }}
                </span>
              </div>
              @if (lote.fabricanteVerificado) {
                <span class="verif-chip"><mat-icon>verified</mat-icon> Verificado</span>
              }
            </div>

            <div class="lot-body">
              <div class="lot-meta">
                <span>{{ lote.material }}</span>
                <span class="tc-inline-row"><mat-icon class="tc-inline-ico">location_on</mat-icon> {{ lote.distritoFabricante }}</span>
              </div>

              <h3>{{ lote.titulo }}</h3>

              <div class="seller-row">
                <span>{{ lote.razonSocialFabricante }}</span>
                <span class="stars tc-inline-row"><mat-icon class="tc-inline-ico">star</mat-icon> {{ lote.calificacionPromedio || 5.0 }}</span>
              </div>

              <div class="specs-strip">
                <div><small>Cantidad</small><strong>{{ lote.cantidad }} u.</strong></div>
                <div><small>P. Unitario</small>
                  <strong>
                    @if (lote.ofertaActiva && !lote.ofertaActiva.estaExpirada) {
                      <s class="old-p">{{ i18n.formatMoney(lote.precioUnitario) }}</s>
                      {{ i18n.formatMoney(lote.ofertaActiva.precioConDescuento) }}
                    } @else {
                      {{ i18n.formatMoney(lote.precioUnitario) }}
                    }
                  </strong>
                </div>
                <div><small>Lote Total</small><strong>{{ i18n.formatMoney(lote.precioTotal) }}</strong></div>
              </div>

              @if (lote.precioSugeridoIa) {
                <div class="ia-hint">
                  <mat-icon>auto_awesome</mat-icon>
                  Ref. IA: {{ i18n.formatMoney(lote.precioSugeridoIa) }}/u · ≈ US$ {{ lote.precioUnitarioUsd }}
                </div>
              }

              <div class="lot-footer">
                @if (lote.estado !== 'DISPONIBLE') {
                  <button mat-stroked-button disabled class="buy-btn">{{ lote.estado }}</button>
                } @else if (auth.role() === 'FABRICANTE' && auth.userId() === lote.idFabricante) {
                  <button mat-stroked-button disabled class="buy-btn">
                    <mat-icon>inventory_2</mat-icon> Tu lote publicado
                  </button>
                } @else if (auth.isAuthenticated() && auth.role() !== 'COMPRADOR') {
                  <button mat-stroked-button disabled class="buy-btn">
                    <mat-icon>visibility</mat-icon> Disponible solo para compradores
                  </button>
                } @else {
                  <button mat-flat-button class="tc-btn-primary buy-btn" (click)="comprarConEscrow(lote)">
                    <mat-icon>shield</mat-icon> Comprar con Pago Protegido
                  </button>
                }
              </div>
            </div>
          </mat-card>
        }
      </div>

      @if (totalElements() > 0) {
        <div class="tc-paginator-card">
          <mat-paginator
            [length]="totalElements()"
            [pageSize]="pageSize()"
            [pageIndex]="pageIndex()"
            [pageSizeOptions]="[6, 12, 24]"
            showFirstLastButtons
            (page)="onPageChange($event)">
          </mat-paginator>
        </div>
      }
    </div>
  `,
  styles: [`
    .filter-card { padding: 18px 20px; margin-bottom: 24px; }
    .filter-grid {
      display: grid;
      grid-template-columns: 1.4fr 1fr 1fr 0.75fr 0.75fr auto;
      gap: 12px;
      align-items: center;
    }
    .filter-controls { display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
    .btn-pair { display: flex; gap: 8px; }
    .clear-btn { border-radius: 10px !important; }
    .lots-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 22px; }
    .lot-card {
      overflow: hidden; display: flex; flex-direction: column;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .lot-card:hover { transform: translateY(-4px); box-shadow: var(--tc-shadow-hover) !important; }
    .lot-media {
      position: relative; height: 210px; background: #eef1fa; overflow: hidden;
      display: flex; align-items: center; justify-content: center;
    }
    .lot-media img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.35s ease; }
    .lot-card:hover .lot-media img { transform: scale(1.03); }
    .media-badges { position: absolute; top: 12px; left: 12px; display: flex; gap: 6px; }
    .verif-chip {
      position: absolute; bottom: 10px; right: 10px;
      display: inline-flex; align-items: center; gap: 4px;
      background: rgba(47, 157, 97, 0.95); color: #fff;
      padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
    }
    .verif-chip mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .lot-body { padding: 18px; display: flex; flex-direction: column; flex: 1; gap: 9px; }
    .lot-meta { display: flex; justify-content: space-between; font-size: 11.5px; color: var(--tc-muted); font-weight: 600; }
    .lot-body h3 { margin: 0; font-size: 15.5px; line-height: 1.35; }
    .seller-row { display: flex; justify-content: space-between; font-size: 12px; color: var(--tc-muted); }
    .stars { color: #d97706; font-weight: 700; }
    .specs-strip {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
      padding: 11px 12px; border-radius: 10px; background: var(--tc-bg);
    }
    .specs-strip small { display: block; font-size: 10.5px; color: var(--tc-muted); }
    .specs-strip strong { font-size: 13px; color: var(--tc-indigo-deep); }
    .old-p { color: #9ca3af; font-size: 11px; margin-right: 4px; }
    .ia-hint {
      display: flex; align-items: center; gap: 6px;
      font-size: 11.5px; color: var(--tc-green); font-weight: 600;
    }
    .ia-hint mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .lot-footer { margin-top: auto; padding-top: 8px; }
    .buy-btn { width: 100%; height: 43px; }
    @media (max-width: 1120px) {
      .filter-grid { grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
      .filter-controls { align-items: flex-start; }
    }
  `]
})
export class CatalogoComponent implements OnInit {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly lotes = signal<Lote[]>([]);
  readonly totalElements = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(6);

  search = '';
  tipoProducto = '';
  distrito = '';
  maxPrecio: number | null = null;
  minCantidad: number | null = null;
  soloOfertas = false;

  ngOnInit(): void {
    this.cargarPagina();
  }

  isLocalAsset(url?: string): boolean {
    return !url || url.startsWith('/images/');
  }

  onImgError(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.src = '/images/tela.png';
    img.style.objectFit = 'contain';
  }

  buscar(): void {
    this.pageIndex.set(0);
    this.cargarPagina();
  }

  onPageChange(ev: PageEvent): void {
    this.pageIndex.set(ev.pageIndex);
    this.pageSize.set(ev.pageSize);
    this.cargarPagina();
  }

  cargarPagina(): void {
    this.loading.set(true);
    this.api.filtrarLotesPaginado({
      search: this.search,
      tipoProducto: this.tipoProducto,
      distrito: this.distrito,
      maxPrecio: this.maxPrecio,
      minCantidad: this.minCantidad,
      estado: 'DISPONIBLE',
      soloOfertas: this.soloOfertas,
      page: this.pageIndex(),
      size: this.pageSize()
    }).subscribe({
      next: (res) => {
        this.lotes.set(res.content);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  limpiar(): void {
    this.search = '';
    this.tipoProducto = '';
    this.distrito = '';
    this.maxPrecio = null;
    this.minCantidad = null;
    this.soloOfertas = false;
    this.buscar();
  }

  comprarConEscrow(lote: Lote): void {
    if (!this.auth.isAuthenticated()) {
      this.snack.open('Inicia sesion como COMPRADOR para adquirir lotes con pago en custodia', 'Ir a Login', { duration: 4000 })
        .onAction().subscribe(() => this.router.navigate(['/auth/login']));
      return;
    }
    if (this.auth.role() !== 'COMPRADOR') {
      this.snack.open('Solo las cuentas de Comprador pueden generar ordenes de compra.', 'OK', { duration: 4000 });
      return;
    }

    const ref = this.dialog.open(EscrowCheckoutDialogComponent, {
      width: '500px',
      maxWidth: '94vw',
      data: { lote }
    });

    ref.afterClosed().subscribe((result) => {
      if (!result) return;
      this.api.crearPedido({
        idComprador: this.auth.userId()!,
        idLote: lote.id,
        direccionEnvio: result.direccionEnvio,
        costoEnvio: result.costoEnvio
      }).subscribe({
        next: (pedido) => {
          this.snack.open(`Pedido creado (${pedido.referenciaPasarela}). Fondos retenidos en custodia Escrow.`, 'Ver Pedidos', { duration: 5000 })
            .onAction().subscribe(() => this.router.navigate(['/pedidos']));
          this.buscar();
        },
        error: (err) => this.snack.open(err.error?.message || 'No se pudo procesar el pedido', 'Cerrar', { duration: 4000 })
      });
    });
  }
}
