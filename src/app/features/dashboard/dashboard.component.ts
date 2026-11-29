import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Chart, registerables } from 'chart.js';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { ClimaLimaExterno, ReporteDashboard } from '../../core/models/textilclear.models';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressBarModule
  ],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Panel Ejecutivo TextilClear</h1>
          <p>
            Bienvenido, <strong>{{ auth.currentUser()?.nombreVisible }}</strong> · Monitoreo en tiempo real
          </p>
        </div>
        <div class="header-btns">
          @if (auth.role() === 'FABRICANTE' || auth.role() === 'ADMIN') {
            <a mat-flat-button class="tc-btn-primary" routerLink="/publicar-lote">
              <mat-icon>add_box</mat-icon> Publicar Lote (IA)
            </a>
            <a mat-stroked-button routerLink="/reportes">
              <mat-icon>picture_as_pdf</mat-icon> Reportes PDF/CSV
            </a>
          }
        </div>
      </div>

      @if (loading()) {
        <mat-progress-bar mode="indeterminate"></mat-progress-bar>
      }

      @if (data(); as d) {
        <!-- KPIs -->
        <section class="tc-kpi-grid" aria-label="Indicadores clave de negocio">
          <div class="tc-kpi-card">
            <div class="tc-kpi-icon green"><mat-icon>payments</mat-icon></div>
            <div class="tc-kpi-meta">
              <small>Ingresos Liberados (Escrow)</small>
              <strong>{{ i18n.formatMoney(d.ingresosLiberados) }}</strong>
            </div>
          </div>

          <div class="tc-kpi-card">
            <div class="tc-kpi-icon indigo"><mat-icon>shield</mat-icon></div>
            <div class="tc-kpi-meta">
              <small>Fondos Retenidos en Custodia</small>
              <strong>{{ i18n.formatMoney(d.fondosEnCustodia) }}</strong>
            </div>
          </div>

          <div class="tc-kpi-card">
            <div class="tc-kpi-icon orange"><mat-icon>inventory_2</mat-icon></div>
            <div class="tc-kpi-meta">
              <small>Sobrestock Activo ({{ d.lotesDisponibles }} lotes)</small>
              <strong>{{ i18n.formatMoney(d.valorInventarioActivo) }}</strong>
            </div>
          </div>

          <div class="tc-kpi-card">
            <div class="tc-kpi-icon amber"><mat-icon>star</mat-icon></div>
            <div class="tc-kpi-meta">
              <small>Unidades Liquidadas / Reputacion</small>
              <strong class="tc-inline-row">{{ d.unidadesLiquidadas }} u. · {{ d.calificacionPromedioGlobal }} <mat-icon style="color:#f59e0b;font-size:20px;width:20px;height:20px;">star</mat-icon></strong>
            </div>
          </div>
        </section>

        <!-- Clima Lima Externo + Tipo de Cambio -->
        @if (clima(); as c) {
          <mat-card class="tc-card weather-banner">
            <div class="weather-left">
              <mat-icon class="weather-ico">wb_cloudy</mat-icon>
              <div>
                <strong>Clima Despacho Lima ({{ c.distrito }}) — {{ c.temperaturaCelsius }}°C · {{ c.condicion }} · Humedad {{ c.humedadPorcentaje }}%</strong>
                <p>{{ c.recomendacionDespachoTextil }}</p>
              </div>
            </div>
            <span class="tc-pill green">{{ c.estadoConexion }} · Open-Meteo API</span>
          </mat-card>
        }

        <!-- Graficos Interactivos Chart.js -->
        <div class="charts-grid">
          <mat-card class="tc-card chart-box">
            <h3>Distribucion de Sobrestock por Material</h3>
            <div class="canvas-wrap"><canvas #materialChart></canvas></div>
          </mat-card>

          <mat-card class="tc-card chart-box">
            <h3>Volumen Comercial por Distrito en Lima (S/)</h3>
            <div class="canvas-wrap"><canvas #distritoChart></canvas></div>
          </mat-card>
        </div>

        <!-- Ranking de Fabricantes -->
        <mat-card class="tc-card table-card">
          <div class="card-top-row">
            <div>
              <h3>Ranking de Talleres y Confeccionistas Verificados</h3>
              <p>Desempeño comercial, reputacion y liquidacion de sobrestock</p>
            </div>
            <a mat-button color="primary" routerLink="/resenas">Ver todas las reseñas →</a>
          </div>

          <div class="tc-table-wrap">
            <table mat-table [dataSource]="rankingPaginado()">
              <ng-container matColumnDef="razonSocial">
                <th mat-header-cell *matHeaderCellDef>Taller Textil</th>
                <td mat-cell *matCellDef="let r"><strong>{{ r.razonSocial }}</strong></td>
              </ng-container>

              <ng-container matColumnDef="distrito">
                <th mat-header-cell *matHeaderCellDef>Distrito</th>
                <td mat-cell *matCellDef="let r">{{ r.distrito }}</td>
              </ng-container>

              <ng-container matColumnDef="verificacion">
                <th mat-header-cell *matHeaderCellDef>Verificacion RUC</th>
                <td mat-cell *matCellDef="let r">
                  <span class="tc-pill" [ngClass]="r.estadoVerificacion === 'VERIFICADO' ? 'green' : 'amber'">
                    {{ r.estadoVerificacion }}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="vendidos">
                <th mat-header-cell *matHeaderCellDef>Lotes Vendidos</th>
                <td mat-cell *matCellDef="let r">{{ r.lotesVendidos }}</td>
              </ng-container>

              <ng-container matColumnDef="ingresos">
                <th mat-header-cell *matHeaderCellDef>Ingresos Liberados</th>
                <td mat-cell *matCellDef="let r"><strong>{{ i18n.formatMoney(r.ingresosLiberados) }}</strong></td>
              </ng-container>

              <ng-container matColumnDef="rating">
                <th mat-header-cell *matHeaderCellDef>Reputacion</th>
                <td mat-cell *matCellDef="let r">
                  <span class="tc-pill indigo"><mat-icon>star</mat-icon> {{ r.calificacionPromedio }} ({{ r.totalResenas }})</span>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="cols"></tr>
              <tr mat-row *matRowDef="let row; columns: cols;"></tr>
            </table>
          </div>
          <mat-paginator
            class="tc-paginator"
            [length]="d.rankingFabricantes.length"
            [pageSize]="rankingPageSize()"
            [pageIndex]="rankingPageIndex()"
            [pageSizeOptions]="[5, 10, 20]"
            showFirstLastButtons
            (page)="onRankingPage($event)">
          </mat-paginator>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .header-btns { display: flex; gap: 10px; flex-wrap: wrap; }
    .weather-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 16px 20px;
      margin-bottom: 22px;
      border-left: 5px solid var(--tc-indigo);
    }
    .weather-left { display: flex; align-items: center; gap: 14px; }
    .weather-ico { font-size: 32px; width: 32px; height: 32px; color: var(--tc-indigo); }
    .weather-left p { margin: 2px 0 0; font-size: 12.5px; color: var(--tc-muted); }
    .charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 22px; }
    .chart-box { padding: 20px; }
    .chart-box h3 { margin: 0 0 14px; font-size: 16px; }
    .canvas-wrap { position: relative; height: 270px; }
    .table-card { padding: 20px; }
    .card-top-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; margin-bottom: 12px; }
    .card-top-row h3 { margin: 0; font-size: 16px; }
    .card-top-row p { margin: 2px 0 0; font-size: 12.5px; color: var(--tc-muted); }
    @media (max-width: 900px) { .charts-grid { grid-template-columns: 1fr; } }
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);

  @ViewChild('materialChart') materialChartRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('distritoChart') distritoChartRef?: ElementRef<HTMLCanvasElement>;

  readonly loading = signal(true);
  readonly data = signal<ReporteDashboard | null>(null);
  readonly clima = signal<ClimaLimaExterno | null>(null);
  readonly cols = ['razonSocial', 'distrito', 'verificacion', 'vendidos', 'ingresos', 'rating'];
  readonly rankingPageIndex = signal(0);
  readonly rankingPageSize = signal(5);

  private charts: Chart[] = [];

  rankingPaginado() {
    const lista = this.data()?.rankingFabricantes ?? [];
    const start = this.rankingPageIndex() * this.rankingPageSize();
    return lista.slice(start, start + this.rankingPageSize());
  }

  onRankingPage(ev: PageEvent): void {
    this.rankingPageIndex.set(ev.pageIndex);
    this.rankingPageSize.set(ev.pageSize);
  }

  ngOnInit(): void {
    const fabFilter = this.auth.role() === 'FABRICANTE' ? this.auth.userId() ?? undefined : undefined;
    this.api.obtenerDashboard(fabFilter).subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
        setTimeout(() => this.renderCharts(res), 60);
      },
      error: () => this.loading.set(false)
    });

    this.api.obtenerClimaLima(this.auth.currentUser()?.distrito || 'La Victoria').subscribe({
      next: (c) => this.clima.set(c),
      error: () => {}
    });
  }

  ngAfterViewInit(): void {
    const d = this.data();
    if (d) this.renderCharts(d);
  }

  ngOnDestroy(): void {
    this.charts.forEach((c) => c.destroy());
  }

  private renderCharts(d: ReporteDashboard): void {
    this.charts.forEach((c) => c.destroy());
    this.charts = [];

    if (this.materialChartRef?.nativeElement) {
      const labels = Object.keys(d.lotesPorMaterial || {});
      const values = Object.values(d.lotesPorMaterial || {});
      this.charts.push(
        new Chart(this.materialChartRef.nativeElement, {
          type: 'doughnut',
          data: {
            labels,
            datasets: [{
              data: values,
              backgroundColor: ['#29366f', '#e96840', '#2f9d61', '#7483d8', '#f59e0b', '#0ea5e9', '#64748b']
            }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
        })
      );
    }

    if (this.distritoChartRef?.nativeElement) {
      const labels = Object.keys(d.ingresosPorDistrito || {});
      const values = Object.values(d.ingresosPorDistrito || {});
      this.charts.push(
        new Chart(this.distritoChartRef.nativeElement, {
          type: 'bar',
          data: {
            labels: labels.length ? labels : ['La Victoria', 'SJL'],
            datasets: [{
              label: 'Volumen Comercial (S/)',
              data: values.length ? values : [0, 0],
              backgroundColor: '#29366f',
              borderRadius: 8
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
          }
        })
      );
    }
  }
}
