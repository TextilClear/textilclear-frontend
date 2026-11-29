import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ApiService } from '../../core/services/api.service';
import { AuditoriaLog } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatFormFieldModule,
    MatSelectModule, MatButtonModule, MatIconModule, MatTableModule, MatPaginatorModule
  ],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Auditoria y Trazabilidad de Operaciones</h1>
          <p>Historial inmutable paginado desde base de datos con filtros por entidad y operacion</p>
        </div>
        <span class="tc-pill indigo">
          <mat-icon>fact_check</mat-icon>
          {{ totalElements() }} eventos totales
        </span>
      </div>

      <mat-card class="tc-card filter-card">
        <div class="filter-bar-row">
          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="filter-field">
            <mat-label>Modulo / Entidad</mat-label>
            <mat-select [(ngModel)]="tabla" (selectionChange)="aplicarFiltro()">
              <mat-option value="">Todos los modulos</mat-option>
              <mat-option value="tm_usuarios">Usuarios (tm_usuarios)</mat-option>
              <mat-option value="tm_fabricantes">Fabricantes (tm_fabricantes)</mat-option>
              <mat-option value="tm_lotes">Lotes (tm_lotes)</mat-option>
              <mat-option value="tm_ofertas_relampago">Ofertas (tm_ofertas_relampago)</mat-option>
              <mat-option value="tm_pedidos">Pedidos (tm_pedidos)</mat-option>
              <mat-option value="tm_rutas_despacho">Despachos (tm_rutas_despacho)</mat-option>
              <mat-option value="tm_resenas">Reseñas (tm_resenas)</mat-option>
              <mat-option value="tm_mensajes_contacto">Contacto (tm_mensajes_contacto)</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="filter-field-sm">
            <mat-label>Tipo de Operacion</mat-label>
            <mat-select [(ngModel)]="operacion" (selectionChange)="aplicarFiltro()">
              <mat-option value="">Todas</mat-option>
              <mat-option value="INSERT">INSERT</mat-option>
              <mat-option value="UPDATE">UPDATE</mat-option>
              <mat-option value="LOGIN">LOGIN</mat-option>
              <mat-option value="EXPORT">EXPORT</mat-option>
            </mat-select>
          </mat-form-field>

          <button mat-stroked-button class="reset-btn" (click)="limpiar()">
            <mat-icon>restart_alt</mat-icon>
            Restablecer
          </button>
        </div>
      </mat-card>

      <mat-card class="tc-card table-card">
        <div class="tc-table-wrap">
          <table mat-table [dataSource]="logs()">
            <ng-container matColumnDef="fecha">
              <th mat-header-cell *matHeaderCellDef>Fecha / Hora</th>
              <td mat-cell *matCellDef="let l" class="nowrap">{{ l.fechaHora | date:'dd/MM/yyyy HH:mm:ss' }}</td>
            </ng-container>
            <ng-container matColumnDef="op">
              <th mat-header-cell *matHeaderCellDef>Operacion</th>
              <td mat-cell *matCellDef="let l">
                <span class="tc-pill" [ngClass]="l.tipoOperacion === 'INSERT' ? 'green' : l.tipoOperacion === 'LOGIN' ? 'indigo' : 'amber'">
                  {{ l.tipoOperacion }}
                </span>
              </td>
            </ng-container>
            <ng-container matColumnDef="tabla">
              <th mat-header-cell *matHeaderCellDef>Entidad</th>
              <td mat-cell *matCellDef="let l"><code>{{ l.nombreTabla }}</code></td>
            </ng-container>
            <ng-container matColumnDef="usuario">
              <th mat-header-cell *matHeaderCellDef>Usuario</th>
              <td mat-cell *matCellDef="let l">{{ l.correoUsuario }}</td>
            </ng-container>
            <ng-container matColumnDef="detalle">
              <th mat-header-cell *matHeaderCellDef>Detalle (Antes / Despues)</th>
              <td mat-cell *matCellDef="let l">
                @if (l.datosAnteriores) {
                  <small class="prev-val">{{ l.datosAnteriores }} &rarr; </small>
                }
                <span>{{ l.datosNuevos }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="ip">
              <th mat-header-cell *matHeaderCellDef>IP Cliente</th>
              <td mat-cell *matCellDef="let l"><code>{{ l.direccionIp }}</code></td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let row; columns: cols;"></tr>
          </table>
        </div>

        <mat-paginator
          class="tc-paginator"
          [length]="totalElements()"
          [pageSize]="pageSize()"
          [pageIndex]="pageIndex()"
          [pageSizeOptions]="[5, 10, 25, 50]"
          showFirstLastButtons
          (page)="onPageChange($event)">
        </mat-paginator>
      </mat-card>
    </div>
  `,
  styles: [`
    .filter-card { padding: 18px 20px; }
    .filter-bar-row {
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
    }
    .filter-field { min-width: 280px; flex: 1 1 280px; max-width: 360px; }
    .filter-field-sm { min-width: 200px; flex: 0 1 230px; }
    .reset-btn { height: 50px !important; padding: 0 20px !important; }
    .table-card { padding: 12px 16px 4px; margin-top: 20px; }
    .nowrap { white-space: nowrap; }
    .prev-val { color: #7e869c; }
    code { background: var(--tc-indigo-soft); padding: 3px 7px; border-radius: 6px; font-size: 12px; color: var(--tc-indigo); }
  `]
})
export class AuditoriaComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly logs = signal<AuditoriaLog[]>([]);
  readonly totalElements = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly cols = ['fecha', 'op', 'tabla', 'usuario', 'detalle', 'ip'];

  tabla = '';
  operacion = '';

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.listarAuditoriaPaginado(
      this.tabla || undefined,
      this.operacion || undefined,
      this.pageIndex(),
      this.pageSize()
    ).subscribe({
      next: (res) => {
        this.logs.set(res.content);
        this.totalElements.set(res.totalElements);
      }
    });
  }

  aplicarFiltro(): void {
    this.pageIndex.set(0);
    this.cargar();
  }

  onPageChange(ev: PageEvent): void {
    this.pageIndex.set(ev.pageIndex);
    this.pageSize.set(ev.pageSize);
    this.cargar();
  }

  limpiar(): void {
    this.tabla = '';
    this.operacion = '';
    this.pageIndex.set(0);
    this.cargar();
  }
}
