import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { Pedido } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-rate-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title style="color:#29366f;">Calificar al Taller Fabricante</h2>
    <mat-dialog-content>
      <p style="margin-top:0;color:#646d82;font-size:13px;">
        Lote: <strong>{{ data.pedido.tituloLote }}</strong> · {{ data.pedido.razonSocialFabricante }}
      </p>
      <div style="display:flex;gap:8px;margin-bottom:16px;">
        @for (s of [1,2,3,4,5]; track s) {
          <button mat-icon-button type="button" (click)="calificacion = s" [attr.aria-label]="s + ' estrellas'">
            <mat-icon [style.color]="s <= calificacion ? '#f59e0b' : '#cbd5e1'">star</mat-icon>
          </button>
        }
        <span style="align-self:center;font-weight:700;color:#29366f;">{{ calificacion }} / 5</span>
      </div>
      <mat-form-field appearance="outline" style="width:100%;">
        <mat-label>Comentario sobre calidad y cumplimiento</mat-label>
        <textarea matInput rows="4" [(ngModel)]="comentario" placeholder="Describe la calidad del lote y la puntualidad..."></textarea>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button class="tc-btn-primary" (click)="save()" [disabled]="!comentario.trim()">Publicar Reseña</button>
    </mat-dialog-actions>
  `
})
export class RateDialogComponent {
  calificacion = 5;
  comentario = '';
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { pedido: Pedido },
    private readonly ref: MatDialogRef<RateDialogComponent>
  ) {}
  save(): void {
    this.ref.close({ calificacion: this.calificacion, comentario: this.comentario.trim() });
  }
}

@Component({
  selector: 'app-dispute-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title style="color:#c62828;">Reportar Problema con el Pedido</h2>
    <mat-dialog-content>
      <p style="font-size:13px;color:#5f6775;">
        Al reportar una incidencia, <strong>TextilClear congela los fondos en custodia Escrow</strong> hasta resolver la disputa.
      </p>
      <mat-form-field appearance="outline" style="width:100%;">
        <mat-label>Motivo de la disputa</mat-label>
        <textarea matInput rows="4" [(ngModel)]="motivo" placeholder="Ej. Lote incompleto o material distinto a lo publicado"></textarea>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button color="warn" [disabled]="!motivo.trim()" (click)="ref.close(motivo.trim())">
        Congelar Fondos y Abrir Disputa
      </button>
    </mat-dialog-actions>
  `
})
export class DisputeDialogComponent {
  motivo = '';
  constructor(public ref: MatDialogRef<DisputeDialogComponent>) {}
}

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatDialogModule, MatSnackBarModule, MatPaginatorModule],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Pedidos y Pago Protegido (Escrow)</h1>
          <p>Retencion en custodia, confirmacion de entrega, cancelacion con reembolso y gestion de disputas</p>
        </div>
        <a mat-stroked-button routerLink="/catalogo"><mat-icon>storefront</mat-icon> Ver Catalogo</a>
      </div>

      @if (pedidos().length === 0) {
        <div class="tc-empty">
          <mat-icon>receipt_long</mat-icon>
          <h3>No se registran pedidos todavia</h3>
          <p>Adquiere un lote desde el catalogo para visualizar el flujo Escrow completo.</p>
        </div>
      }

      <div class="orders-list">
        @for (p of pedidos(); track p.id) {
          <mat-card class="tc-card order-card">
            <div class="order-top">
              <div>
                <div class="badges">
                  <span class="tc-pill" [ngClass]="estadoClass(p.estado)">Pedido: {{ p.estado }}</span>
                  <span class="tc-pill" [ngClass]="custodiaClass(p.estadoCustodia)">
                    <mat-icon>shield</mat-icon> Escrow: {{ p.estadoCustodia }} ({{ p.referenciaPasarela }})
                  </span>
                </div>
                <h3>{{ p.tituloLote }}</h3>
                <p class="sub">
                  Fabricante: <strong>{{ p.razonSocialFabricante }}</strong> ({{ p.distritoFabricante }}) ·
                  Comprador: <strong>{{ p.nombreComprador }}</strong>
                </p>
                <p class="sub tc-inline-row"><mat-icon class="tc-inline-ico">location_on</mat-icon> Entrega: {{ p.direccionEnvio }} · {{ p.cantidadLote }} u. ({{ p.materialLote }})</p>
              </div>
              <div class="amount-col">
                <small>Monto Total (inc. envio S/ {{ p.costoEnvio }})</small>
                <strong>{{ i18n.formatMoney(p.montoTotal) }}</strong>
                <small>{{ p.fechaCreacion | date:'dd/MM/yyyy HH:mm' }}</small>
              </div>
            </div>

            <!-- Timeline visual Escrow -->
            <div class="escrow-steps">
              <div class="es-step done"><mat-icon>lock</mat-icon> 1. Pago Retenido</div>
              <div class="es-line" [class.done]="p.estado === 'EN_CAMINO' || p.estado === 'ENTREGADO'"></div>
              <div class="es-step" [class.done]="p.estado === 'EN_CAMINO' || p.estado === 'ENTREGADO'">
                <mat-icon>local_shipping</mat-icon> 2. En Despacho
              </div>
              <div class="es-line" [class.done]="p.estado === 'ENTREGADO'"></div>
              <div class="es-step" [class.done]="p.estado === 'ENTREGADO'">
                <mat-icon>check_circle</mat-icon> 3. Fondos Liberados
              </div>
            </div>

            <div class="order-actions">
              <a mat-stroked-button [routerLink]="['/logistica']" [queryParams]="{ pedido: p.id }">
                <mat-icon>map</mat-icon> Seguimiento en Mapa
              </a>

              @if ((auth.role() === 'COMPRADOR' || auth.role() === 'ADMIN') && (p.estado === 'EN_CUSTODIA' || p.estado === 'EN_CAMINO')) {
                <button mat-flat-button class="tc-btn-green" (click)="confirmarEntrega(p)">
                  <mat-icon>verified</mat-icon> Confirmar Recepcion y Liberar Fondos
                </button>
              }

              @if ((auth.role() === 'COMPRADOR' || auth.role() === 'ADMIN') && p.estado === 'EN_CUSTODIA') {
                <button mat-stroked-button color="warn" (click)="cancelar(p)">
                  <mat-icon>cancel</mat-icon> Cancelar y Reembolsar
                </button>
              }

              @if ((auth.role() === 'COMPRADOR' || auth.role() === 'ADMIN') && (p.estado === 'EN_CUSTODIA' || p.estado === 'EN_CAMINO')) {
                <button mat-stroked-button color="warn" (click)="disputar(p)">
                  <mat-icon>report_problem</mat-icon> Reportar Problema
                </button>
              }

              @if (auth.role() === 'ADMIN' && p.estado === 'DISPUTADO') {
                <button mat-flat-button class="tc-btn-green" (click)="resolver(p, 'LIBERAR')">Resolver: Liberar</button>
                <button mat-flat-button color="warn" (click)="resolver(p, 'REEMBOLSAR')">Resolver: Reembolsar</button>
              }

              @if ((auth.role() === 'COMPRADOR' || auth.role() === 'ADMIN') && p.estado === 'ENTREGADO' && !p.tieneResena) {
                <button mat-flat-button class="tc-btn-primary" (click)="calificar(p)">
                  <mat-icon>star</mat-icon> Calificar al Vendedor
                </button>
              }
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
            [pageSizeOptions]="[5, 10, 20]"
            showFirstLastButtons
            (page)="onPageChange($event)">
          </mat-paginator>
        </div>
      }
    </div>
  `,
  styles: [`
    .orders-list { display: flex; flex-direction: column; gap: 18px; }
    .order-card { padding: 20px; }
    .order-top { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .badges { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .order-top h3 { margin: 0 0 6px; font-size: 17px; }
    .sub { margin: 2px 0; font-size: 12.5px; color: var(--tc-muted); }
    .amount-col { text-align: right; }
    .amount-col small { display: block; color: var(--tc-muted); font-size: 11px; }
    .amount-col strong { font-family: 'Poppins', sans-serif; font-size: 22px; color: var(--tc-indigo); }
    .escrow-steps {
      display: flex; align-items: center; gap: 8px;
      margin: 16px 0; padding: 12px 14px; border-radius: 10px; background: var(--tc-bg);
      flex-wrap: wrap;
    }
    .es-step { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #94a3b8; }
    .es-step.done { color: var(--tc-green); }
    .es-line { flex: 1; min-width: 24px; height: 2px; background: #cbd5e1; }
    .es-line.done { background: var(--tc-green); }
    .order-actions { display: flex; gap: 10px; flex-wrap: wrap; padding-top: 8px; border-top: 1px solid var(--tc-border); }
  `]
})
export class PedidosComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly pedidos = signal<Pedido[]>([]);
  readonly totalElements = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(5);

  ngOnInit(): void {
    this.cargar();
  }

  onPageChange(ev: PageEvent): void {
    this.pageIndex.set(ev.pageIndex);
    this.pageSize.set(ev.pageSize);
    this.cargar();
  }

  cargar(): void {
    const rol = this.auth.role();
    const uid = this.auth.userId()!;
    this.api.listarPedidosPaginado({
      idComprador: rol === 'COMPRADOR' ? uid : undefined,
      idFabricante: rol === 'FABRICANTE' ? uid : undefined,
      page: this.pageIndex(),
      size: this.pageSize()
    }).subscribe({
      next: (res) => {
        this.pedidos.set(res.content);
        this.totalElements.set(res.totalElements);
      }
    });
  }

  confirmarEntrega(p: Pedido): void {
    this.api.confirmarEntrega(p.id).subscribe({
      next: () => {
        this.snack.open('Entrega confirmada. Fondos Escrow liberados al fabricante.', 'OK', { duration: 4000 });
        this.cargar();
      },
      error: (err) => this.snack.open(err.error?.message || 'Error al confirmar entrega', 'OK', { duration: 3500 })
    });
  }

  cancelar(p: Pedido): void {
    this.api.cancelarPedido(p.id).subscribe({
      next: () => {
        this.snack.open('Pedido cancelado. Fondos reembolsados y lote reactivado.', 'OK', { duration: 4000 });
        this.cargar();
      },
      error: (err) => this.snack.open(err.error?.message || 'No se pudo cancelar el pedido', 'OK', { duration: 3500 })
    });
  }

  disputar(p: Pedido): void {
    const ref = this.dialog.open(DisputeDialogComponent, { width: '480px', maxWidth: '94vw' });
    ref.afterClosed().subscribe((motivo) => {
      if (!motivo) return;
      this.api.abrirDisputa(p.id, motivo).subscribe({
        next: () => {
          this.snack.open('Disputa registrada. Fondos congelados en custodia.', 'OK', { duration: 4000 });
          this.cargar();
        }
      });
    });
  }

  resolver(p: Pedido, resolucion: 'REEMBOLSAR' | 'LIBERAR'): void {
    this.api.resolverDisputa(p.id, resolucion).subscribe({
      next: () => {
        this.snack.open(`Disputa resuelta con accion: ${resolucion}`, 'OK', { duration: 3500 });
        this.cargar();
      }
    });
  }

  calificar(p: Pedido): void {
    const ref = this.dialog.open(RateDialogComponent, { width: '480px', maxWidth: '94vw', data: { pedido: p } });
    ref.afterClosed().subscribe((res) => {
      if (!res) return;
      this.api.crearResena({
        idPedido: p.id,
        idFabricante: p.idFabricante,
        idComprador: p.idComprador,
        calificacion: res.calificacion,
        comentario: res.comentario
      }).subscribe({
        next: () => {
          this.snack.open('Gracias. Tu calificacion verificada ya es publica.', 'OK', { duration: 3500 });
          this.cargar();
        },
        error: (err) => this.snack.open(err.error?.message || 'No se pudo registrar la reseña', 'OK', { duration: 3500 })
      });
    });
  }

  estadoClass(e: string): string {
    if (e === 'ENTREGADO') return 'green';
    if (e === 'EN_CAMINO') return 'indigo';
    if (e === 'DISPUTADO' || e === 'CANCELADO') return 'red';
    return 'amber';
  }

  custodiaClass(e: string): string {
    if (e === 'LIBERADO') return 'green';
    if (e === 'REEMBOLSADO') return 'red';
    return 'indigo';
  }
}
