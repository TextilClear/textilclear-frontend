import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/services/api.service';
import { ClimaLimaExterno, GeocodificacionExterna, TipoCambioExterno } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-integraciones',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatIconModule
  ],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Servicios Conectados en Tiempo Real</h1>
          <p>Tipo de cambio oficial PEN/USD, geocodificacion de direcciones en Lima y reporte climatico para planificacion de despachos</p>
        </div>
      </div>

      <div class="api-grid">
        <mat-card class="tc-card api-card">
          <div class="api-head">
            <span class="tc-pill green"><mat-icon>sensors</mat-icon> Tipo de Cambio · {{ fx()?.estadoConexion || 'CONECTANDO' }}</span>
            <mat-icon color="primary">currency_exchange</mat-icon>
          </div>
          <h3>Cotizador Multimoneda (PEN a Divisas)</h3>
          <p class="desc">Convierte el valor de lotes textiles de Soles Peruanos (PEN) a USD, EUR, BRL y MXN en tiempo real.</p>

          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-w">
            <mat-label>Monto de lote en Soles (PEN)</mat-label>
            <input matInput type="number" [(ngModel)]="montoPen" min="1">
          </mat-form-field>

          @if (fx(); as f) {
            <div class="rates-box">
              <div><small>USD ($)</small><strong>US$ {{ (montoPen * f.tasaUsd) | number:'1.2-2' }}</strong></div>
              <div><small>EUR (€)</small><strong>€ {{ (montoPen * f.tasaEur) | number:'1.2-2' }}</strong></div>
              <div><small>BRL (R$)</small><strong>R$ {{ (montoPen * f.tasaBrl) | number:'1.2-2' }}</strong></div>
              <div><small>MXN ($)</small><strong>MX$ {{ (montoPen * f.tasaMxn) | number:'1.2-2' }}</strong></div>
            </div>
            <small class="prov">Fuente: {{ f.proveedor }}</small>
          }

          <button mat-stroked-button class="card-btn" (click)="cargarFx()">
            <mat-icon>refresh</mat-icon> Actualizar Tasas en Vivo
          </button>
        </mat-card>

        <mat-card class="tc-card api-card">
          <div class="api-head">
            <span class="tc-pill indigo"><mat-icon>location_on</mat-icon> Geocodificacion · {{ geo()?.estadoConexion || 'LISTA' }}</span>
            <mat-icon color="primary">map</mat-icon>
          </div>
          <h3>Geocodificador de Direcciones Lima</h3>
          <p class="desc">Convierte direcciones de talleres y compradores en Lima Metropolitana en coordenadas GPS reales para optimizar rutas.</p>

          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-w">
            <mat-label>Direccion en Lima</mat-label>
            <input matInput [(ngModel)]="direccionBuscar" placeholder="Jr. Gamarra 840, La Victoria">
          </mat-form-field>

          <button mat-flat-button class="tc-btn-indigo card-btn" (click)="geocodificar()">
            <mat-icon>my_location</mat-icon> Geocodificar Direccion
          </button>

          @if (geo(); as g) {
            <div class="result-box">
              <p><strong>Normalizada:</strong> {{ g.direccionNormalizada }}</p>
              <p><strong>Lat / Lon:</strong> <code>{{ g.latitud }}, {{ g.longitud }}</code></p>
              <small class="prov">Fuente: {{ g.proveedor }}</small>
            </div>
          }
        </mat-card>

        <mat-card class="tc-card api-card">
          <div class="api-head">
            <span class="tc-pill orange"><mat-icon>wb_sunny</mat-icon> Clima Despacho · {{ clima()?.estadoConexion || 'CONECTANDO' }}</span>
            <mat-icon style="color:#e96840;">cloud</mat-icon>
          </div>
          <h3>Condiciones Climaticas para Despacho Textil</h3>
          <p class="desc">Evalua temperatura, humedad y llovizna en Lima para emitir recomendaciones de embalaje de telas.</p>

          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-w">
            <mat-label>Distrito de Despacho en Lima</mat-label>
            <mat-select [(ngModel)]="distritoClima" (selectionChange)="cargarClima()">
              <mat-option value="La Victoria">La Victoria (Gamarra)</mat-option>
              <mat-option value="San Borja">San Borja</mat-option>
              <mat-option value="San Isidro">San Isidro</mat-option>
              <mat-option value="Los Olivos">Los Olivos</mat-option>
              <mat-option value="Chorrillos">Chorrillos</mat-option>
              <mat-option value="San Juan de Lurigancho">San Juan de Lurigancho</mat-option>
            </mat-select>
          </mat-form-field>

          @if (clima(); as c) {
            <div class="result-box">
              <div class="weather-kpis">
                <span class="wkpi"><mat-icon>thermostat</mat-icon> <strong>{{ c.temperaturaCelsius }}°C</strong></span>
                <span class="wkpi"><mat-icon>water_drop</mat-icon> <strong>{{ c.humedadPorcentaje }}%</strong></span>
                <span class="wkpi"><mat-icon>air</mat-icon> <strong>{{ c.vientoKmh }} km/h</strong></span>
              </div>
              <p><strong>Condicion:</strong> {{ c.condicion }}</p>
              <p class="rec-box">{{ c.recomendacionDespachoTextil }}</p>
              <small class="prov">Fuente: {{ c.proveedor }}</small>
            </div>
          }
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .api-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 20px; }
    .api-card { padding: 22px; display: flex; flex-direction: column; gap: 12px; }
    .api-head { display: flex; justify-content: space-between; align-items: center; }
    .api-card h3 { margin: 0; font-size: 17px; }
    .desc { margin: 0; font-size: 12.5px; color: var(--tc-muted); line-height: 1.5; }
    .full-w { width: 100%; }
    .card-btn { height: 42px !important; }
    .rates-box { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .rates-box div { background: var(--tc-bg); padding: 10px 12px; border-radius: 10px; }
    .rates-box small { display: block; font-size: 11px; color: var(--tc-muted); }
    .rates-box strong { color: var(--tc-indigo); font-size: 16px; }
    .result-box { padding: 13px; border-radius: 10px; background: var(--tc-bg); font-size: 12.5px; }
    .result-box p { margin: 0 0 6px; }
    .weather-kpis { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; color: var(--tc-indigo); }
    .wkpi { display: inline-flex; align-items: center; gap: 4px; }
    .wkpi mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--tc-orange); }
    .rec-box { background: #e7f5ec; color: #1f5c3b; padding: 8px 10px; border-radius: 8px; font-weight: 500; }
    .prov { color: var(--tc-muted); font-size: 11px; display: block; margin-top: 4px; }
  `]
})
export class IntegracionesComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly fx = signal<TipoCambioExterno | null>(null);
  readonly geo = signal<GeocodificacionExterna | null>(null);
  readonly clima = signal<ClimaLimaExterno | null>(null);

  montoPen = 3700;
  direccionBuscar = 'Jr. Gamarra 840, La Victoria';
  distritoClima = 'La Victoria';

  ngOnInit(): void {
    this.cargarFx();
    this.geocodificar();
    this.cargarClima();
  }

  cargarFx(): void {
    this.api.obtenerTipoCambio().subscribe({ next: (d) => this.fx.set(d) });
  }

  geocodificar(): void {
    this.api.geocodificarDireccion(this.direccionBuscar).subscribe({ next: (d) => this.geo.set(d) });
  }

  cargarClima(): void {
    this.api.obtenerClimaLima(this.distritoClima).subscribe({ next: (d) => this.clima.set(d) });
  }
}
