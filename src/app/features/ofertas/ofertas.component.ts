import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { OfertaRelampago } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-ofertas',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatSnackBarModule, MatPaginatorModule],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1 class="tc-inline-row"><mat-icon style="color:#e96840;font-size:28px;width:28px;height:28px;">bolt</mat-icon> Ofertas Relampago (Hasta 72h)</h1>
          <p>Remates de sobrestock por tiempo limitado con cuenta regresiva en vivo</p>
        </div>
        <a mat-flat-button class="tc-btn-indigo" routerLink="/catalogo">
          <mat-icon>storefront</mat-icon> Ir al Catalogo Completo
        </a>
      </div>

      @if (ofertas().length === 0) {
        <div class="tc-empty">
          <mat-icon>bolt</mat-icon>
          <h3>No hay ofertas relampago activas en este momento</h3>
          <p>Los confeccionistas pueden activar remates relampago desde "Mis Lotes".</p>
        </div>
      }

      <div class="flash-grid">
        @for (o of ofertas(); track o.id) {
          <mat-card class="tc-card flash-card">
            <div class="flash-top">
              <span class="tc-pill orange"><mat-icon>bolt</mat-icon> -{{ o.porcentajeDescuento }}% OFF</span>
              <span class="countdown"><mat-icon>timer</mat-icon> {{ tiempoRestante(o.fechaExpiracion) }}</span>
            </div>

            <h3>{{ o.tituloLote }}</h3>

            <div class="price-box">
              <div>
                <small>Precio Normal</small>
                <s class="old">{{ i18n.formatMoney(o.precioOriginal) }}</s>
              </div>
              <div>
                <small>Precio Relampago</small>
                <strong class="new">{{ i18n.formatMoney(o.precioConDescuento) }}</strong>
              </div>
            </div>

            <div class="flash-actions">
              <a mat-flat-button class="tc-btn-primary" routerLink="/catalogo" style="flex:1;">
                <mat-icon>shopping_cart</mat-icon> Aprovechar en Catalogo
              </a>
              @if (auth.role() === 'ADMIN' || auth.role() === 'FABRICANTE') {
                <button mat-stroked-button color="warn" (click)="cancelar(o.id)">Cancelar</button>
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
            [pageSizeOptions]="[6, 12, 24]"
            showFirstLastButtons
            (page)="onPageChange($event)">
          </mat-paginator>
        </div>
      }
    </div>
  `,
  styles: [`
    .flash-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; }
    .flash-card { padding: 20px; border-top: 4px solid var(--tc-orange); display: flex; flex-direction: column; gap: 14px; }
    .flash-top { display: flex; justify-content: space-between; align-items: center; }
    .countdown {
      display: inline-flex; align-items: center; gap: 4px;
      font-family: monospace; font-size: 13px; font-weight: 700; color: var(--tc-indigo);
      background: var(--tc-indigo-soft); padding: 4px 10px; border-radius: 8px;
    }
    .countdown mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .flash-card h3 { margin: 0; font-size: 16px; }
    .price-box {
      display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
      background: var(--tc-bg); padding: 12px; border-radius: 10px;
    }
    .price-box small { display: block; font-size: 11px; color: var(--tc-muted); }
    .old { color: #8c93a4; font-size: 14px; }
    .new { color: var(--tc-orange); font-size: 20px; font-family: 'Poppins', sans-serif; }
    .flash-actions { display: flex; gap: 8px; margin-top: auto; }
  `]
})
export class OfertasComponent implements OnInit, OnDestroy {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly snack = inject(MatSnackBar);

  readonly ofertas = signal<OfertaRelampago[]>([]);
  readonly totalElements = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(6);
  readonly now = signal(Date.now());
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.cargar();
    this.timer = setInterval(() => this.now.set(Date.now()), 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  onPageChange(ev: PageEvent): void {
    this.pageIndex.set(ev.pageIndex);
    this.pageSize.set(ev.pageSize);
    this.cargar();
  }

  cargar(): void {
    this.api.listarOfertasActivasPaginado(this.pageIndex(), this.pageSize()).subscribe({
      next: (res) => {
        this.ofertas.set(res.content);
        this.totalElements.set(res.totalElements);
      }
    });
  }

  tiempoRestante(expIso: string): string {
    const diff = Math.max(0, new Date(expIso).getTime() - this.now());
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  }

  cancelar(id: number): void {
    this.api.cancelarOferta(id).subscribe({
      next: () => {
        this.snack.open('Oferta relampago cancelada', 'OK', { duration: 3000 });
        this.cargar();
      }
    });
  }
}
