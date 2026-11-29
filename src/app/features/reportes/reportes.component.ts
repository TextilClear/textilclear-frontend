import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { ReporteVentaItem } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatTableModule, MatPaginatorModule, MatSnackBarModule
  ],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Reportes y Analitica Comercial</h1>
          <p>
            {{ auth.role() === 'FABRICANTE'
              ? 'Consulta tus ventas liquidadas por periodo y exporta reportes ejecutivos en PDF y Excel/CSV'
              : 'Filtra transacciones globales por periodo y exporta reportes ejecutivos en PDF y Excel/CSV' }}
          </p>
        </div>
        <div class="export-btns">
          <button mat-flat-button class="tc-btn-primary" (click)="exportarPdf()" [disabled]="items().length === 0">
            <mat-icon>picture_as_pdf</mat-icon> Descargar PDF
          </button>
          <button mat-flat-button class="tc-btn-green" (click)="exportarCsv()" [disabled]="items().length === 0">
            <mat-icon>table_view</mat-icon> Descargar Excel / CSV
          </button>
        </div>
      </div>

      <mat-card class="tc-card filter-card">
        <div class="filter-bar-row">
          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="date-field">
            <mat-label>Fecha Inicio</mat-label>
            <input matInput type="date" [(ngModel)]="fechaInicio">
          </mat-form-field>

          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="date-field">
            <mat-label>Fecha Fin</mat-label>
            <input matInput type="date" [(ngModel)]="fechaFin">
          </mat-form-field>

          <button mat-flat-button class="tc-btn-indigo query-btn" (click)="consultar()">
            <mat-icon>filter_list</mat-icon> Consultar Periodo
          </button>
        </div>
      </mat-card>

      <div class="tc-kpi-grid" style="margin-top:20px;">
        <div class="tc-kpi-card">
          <div class="tc-kpi-icon indigo"><mat-icon>receipt_long</mat-icon></div>
          <div class="tc-kpi-meta"><small>Operaciones en Periodo</small><strong>{{ totalElements() }}</strong></div>
        </div>
        <div class="tc-kpi-card">
          <div class="tc-kpi-icon green"><mat-icon>payments</mat-icon></div>
          <div class="tc-kpi-meta"><small>Volumen Facturado</small><strong>{{ i18n.formatMoney(totalMonto()) }}</strong></div>
        </div>
        <div class="tc-kpi-card">
          <div class="tc-kpi-icon orange"><mat-icon>inventory_2</mat-icon></div>
          <div class="tc-kpi-meta"><small>Unidades Movilizadas</small><strong>{{ totalUnidades() }} u.</strong></div>
        </div>
      </div>

      @if (items().length === 0) {
        <div class="tc-empty">
          <mat-icon>event_busy</mat-icon>
          <h3>No existen transacciones en el periodo seleccionado</h3>
          <p>Ajusta el rango de fechas para consultar ventas e inventario liquidado.</p>
        </div>
      } @else {
        <mat-card class="tc-card table-card">
          <div class="tc-table-wrap">
            <table mat-table [dataSource]="items()">
              <ng-container matColumnDef="fecha">
                <th mat-header-cell *matHeaderCellDef>Fecha</th>
                <td mat-cell *matCellDef="let i" class="nowrap">{{ i.fecha | date:'dd/MM/yyyy HH:mm' }}</td>
              </ng-container>
              <ng-container matColumnDef="lote">
                <th mat-header-cell *matHeaderCellDef>Lote / Material</th>
                <td mat-cell *matCellDef="let i"><strong>{{ i.tituloLote }}</strong><br><small class="muted">{{ i.material }} ({{ i.cantidad }} u.)</small></td>
              </ng-container>
              <ng-container matColumnDef="fabricante">
                <th mat-header-cell *matHeaderCellDef>Fabricante</th>
                <td mat-cell *matCellDef="let i">{{ i.fabricante }}</td>
              </ng-container>
              <ng-container matColumnDef="comprador">
                <th mat-header-cell *matHeaderCellDef>Comprador</th>
                <td mat-cell *matCellDef="let i">{{ i.comprador }}</td>
              </ng-container>
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Pedido / Custodia</th>
                <td mat-cell *matCellDef="let i" class="nowrap">
                  <span class="tc-pill indigo">{{ i.estadoPedido }}</span>
                  <span class="tc-pill green" style="margin-left:6px;">{{ i.estadoCustodia }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="monto">
                <th mat-header-cell *matHeaderCellDef>Total</th>
                <td mat-cell *matCellDef="let i" class="nowrap"><strong>{{ i18n.formatMoney(i.montoTotal) }}</strong></td>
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
      }
    </div>
  `,
  styles: [`
    .export-btns { display: flex; gap: 10px; flex-wrap: wrap; }
    .filter-card { padding: 18px 20px; }
    .filter-bar-row {
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
    }
    .date-field { min-width: 210px; flex: 0 1 240px; }
    .query-btn { height: 50px !important; padding: 0 22px !important; }
    .table-card { padding: 12px 16px; }
    .nowrap { white-space: nowrap; }
    .muted { color: var(--tc-muted); }
  `]
})
export class ReportesComponent implements OnInit {
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<ReporteVentaItem[]>([]);
  readonly totalElements = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly cols = ['fecha', 'lote', 'fabricante', 'comprador', 'estado', 'monto'];

  fechaInicio = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
  fechaFin = new Date().toISOString().slice(0, 10);

  ngOnInit(): void {
    this.cargarPagina();
  }

  private fabId(): string | undefined {
    return this.auth.role() === 'FABRICANTE' ? this.auth.userId() ?? undefined : undefined;
  }

  consultar(): void {
    this.pageIndex.set(0);
    this.cargarPagina();
  }

  onPageChange(ev: PageEvent): void {
    this.pageIndex.set(ev.pageIndex);
    this.pageSize.set(ev.pageSize);
    this.cargarPagina();
  }

  cargarPagina(): void {
    this.api.obtenerReporteVentasPaginado(
      this.fechaInicio, this.fechaFin, this.fabId(), this.pageIndex(), this.pageSize()
    ).subscribe({
      next: (res) => {
        this.items.set(res.content);
        this.totalElements.set(res.totalElements);
      },
      error: () => {
        this.items.set([]);
        this.totalElements.set(0);
      }
    });
  }

  totalMonto(): number {
    return this.items().reduce((acc, x) => acc + Number(x.montoTotal || 0), 0);
  }

  totalUnidades(): number {
    return this.items().reduce((acc, x) => acc + Number(x.cantidad || 0), 0);
  }

  exportarPdf(): void {
    this.api.descargarReportePdf(this.fechaInicio, this.fechaFin, this.fabId()).subscribe({
      next: (blob) => this.descargarArchivo(blob, `textilclear-reporte-${this.fechaInicio}-${this.fechaFin}.pdf`),
      error: () => this.snack.open('No existen transacciones en el periodo seleccionado', 'OK', { duration: 4000 })
    });
  }

  exportarCsv(): void {
    this.api.descargarReporteCsv(this.fechaInicio, this.fechaFin, this.fabId()).subscribe({
      next: (blob) => this.descargarArchivo(blob, `textilclear-reporte-${this.fechaInicio}-${this.fechaFin}.csv`),
      error: () => this.snack.open('No existen transacciones en el periodo seleccionado', 'OK', { duration: 4000 })
    });
  }

  private descargarArchivo(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    this.snack.open(`Archivo ${filename} descargado correctamente`, 'OK', { duration: 3000 });
  }
}
