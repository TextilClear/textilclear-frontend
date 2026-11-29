import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import * as L from 'leaflet';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Pedido, RutaDespacho, RutaOptimizada, SeguimientoEnvio } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-logistica',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTabsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Logistica, Rutas Optimas y Mapa Lima Metropolitana</h1>
          <p>Optimizacion vial real desde Gamarra con geocodificacion en vivo y condiciones climaticas de despacho</p>
        </div>
        @if (canManageRoutes()) {
          <button mat-flat-button class="tc-btn-primary" (click)="crearNuevaRuta()">
            <mat-icon>add_road</mat-icon> Nueva Hoja de Ruta Hoy
          </button>
        }
      </div>

      <div class="logistics-grid">
        <!-- COLUMNA IZQUIERDA: CONTROLES -->
        <mat-card class="tc-card control-card">
          <mat-tab-group [(selectedIndex)]="tabIndex" (selectedIndexChange)="onTabChange($event)">
            <!-- TAB 1: RUTAS DE DESPACHO (SOLO CONDUCTOR Y ADMIN) -->
            @if (canManageRoutes()) {
              <mat-tab label="Rutas de Despacho">
                <div class="tab-pad">
                  <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-w">
                    <mat-label>Seleccionar Hoja de Ruta</mat-label>
                    <mat-select [(ngModel)]="rutaSeleccionadaId" (selectionChange)="onSelectRuta()">
                      @for (r of rutas(); track r.id) {
                        <mat-option [value]="r.id">Ruta #{{ r.id }} · {{ r.fechaAsignada }} ({{ r.estado }})</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>

                  @if (rutaActual(); as r) {
                    <div class="route-actions">
                      <button mat-flat-button class="tc-btn-indigo" (click)="optimizar(r.id!)" style="width:100%;">
                        <mat-icon>route</mat-icon> Optimizar Ruta Vial en Lima
                      </button>
                    </div>

                    @if (pedidosDisponiblesParaRuta().length > 0 && r.estado !== 'COMPLETADA') {
                      <div class="add-stop-box">
                        <mat-form-field appearance="outline" subscriptSizing="dynamic" style="flex:1;">
                          <mat-label>Agregar pedido a esta ruta</mat-label>
                          <mat-select [(ngModel)]="pedidoParaAgregar">
                            @for (p of pedidosDisponiblesParaRuta(); track p.id) {
                              <mat-option [value]="p.id">{{ p.tituloLote }} — {{ p.direccionEnvio }}</mat-option>
                            }
                          </mat-select>
                        </mat-form-field>
                        <button mat-flat-button class="tc-btn-green add-stop-btn" (click)="agregarParada()" [disabled]="!pedidoParaAgregar">
                          <mat-icon>add_location_alt</mat-icon> Parada
                        </button>
                      </div>
                    }

                    <h4 class="stops-title">Paradas Programadas ({{ r.paradas?.length || 0 }})</h4>
                    @for (par of r.paradas || []; track par.id) {
                      <div class="stop-card">
                        <div class="stop-head">
                          <span class="seq-badge">{{ par.secuenciaParada }}</span>
                          <div class="stop-info">
                            <strong>{{ par.nombreComprador }}</strong>
                            <small>{{ par.direccionEnvio }}</small>
                          </div>
                          <span class="tc-pill" [ngClass]="par.estado === 'ENTREGADO' ? 'green' : par.estado === 'REPROGRAMADO' ? 'red' : 'amber'">
                            {{ par.estado }}
                          </span>
                        </div>

                        @if (par.estado === 'PENDIENTE') {
                          <div class="stop-btns">
                            <button mat-stroked-button class="stop-btn" (click)="marcarParada(par.id!, 'ENTREGADO')">
                              <mat-icon>check_circle_outline</mat-icon> Entregado
                            </button>
                            <button mat-stroked-button class="tc-btn-danger-outline stop-btn" (click)="omitirYRecalcular(r.id!, par.id!)">
                              <mat-icon>refresh</mat-icon> Omitir y Recalcular
                            </button>
                          </div>
                        } @else if (par.estado === 'ENTREGADO') {
                          <div class="stop-done">
                            <mat-icon>task_alt</mat-icon> Entrega registrada en destino
                          </div>
                        }
                      </div>
                    }
                  }

                  @if (rutaOptimizada(); as opt) {
                    <div class="opt-summary">
                      <div class="opt-title">
                        <mat-icon>verified</mat-icon>
                        <strong>{{ opt.algoritmoAplicado }}</strong>
                      </div>
                      <p class="opt-metrics">
                        Distancia vial real: <strong>{{ opt.distanciaTotalKm }} km</strong> · Tiempo estimado: <strong>{{ opt.tiempoEstimadoMinutos }} min</strong>
                      </p>
                      <div class="clima-txt">
                        <mat-icon>wb_cloudy</mat-icon>
                        <span>{{ opt.climaLima.condicion }} ({{ opt.climaLima.temperaturaCelsius }}°C) — {{ opt.climaLima.recomendacionDespachoTextil }}</span>
                      </div>
                    </div>
                  }
                </div>
              </mat-tab>
            }

            <!-- TAB 2: SEGUIMIENTO EN TIEMPO REAL -->
            <mat-tab label="Seguimiento en Vivo">
              <div class="tab-pad">
                @if (todosPedidos().length === 0) {
                  <div class="empty-mini">
                    <mat-icon>local_shipping</mat-icon>
                    <p>No tienes pedidos activos para rastrear en este momento.</p>
                  </div>
                } @else {
                  <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-w">
                    <mat-label>Seleccionar Pedido a Rastrear</mat-label>
                    <mat-select [(ngModel)]="pedidoRastreadoId" (selectionChange)="rastrearPedido()">
                      @for (p of todosPedidos(); track p.id) {
                        <mat-option [value]="p.id">{{ p.tituloLote }} ({{ p.estado }})</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>

                  @if (seguimiento(); as s) {
                    <div class="track-box">
                      @if (s.alertaProximidad500m) {
                        <div class="prox-alert">
                          <mat-icon>notifications_active</mat-icon>
                          <span><strong>Alerta &lt; 500 m:</strong> El repartidor esta llegando a tu direccion.</span>
                        </div>
                      }
                      <p><strong>Estado:</strong> {{ s.estadoPedido }} ({{ s.estadoParada }})</p>
                      <p><strong>Origen:</strong> {{ s.origenTaller }}</p>
                      <p><strong>Destino:</strong> {{ s.destinoEntrega }}</p>
                      <p><strong>Conductor:</strong> {{ s.correoConductor }}</p>
                      <div class="track-metrics">
                        <div><small>Distancia vial restante</small><strong>{{ s.distanciaRestanteKm }} km</strong></div>
                        <div><small>ETA Estimado</small><strong>{{ s.etaMinutos }} min</strong></div>
                      </div>
                      <p class="track-msg">{{ s.mensajeSeguimiento }}</p>
                      @if (s.climaDestino) {
                        <div class="clima-txt">
                          <mat-icon>wb_cloudy</mat-icon>
                          <span>Destino: {{ s.climaDestino.temperaturaCelsius }}°C · {{ s.climaDestino.condicion }} · {{ s.climaDestino.recomendacionDespachoTextil }}</span>
                        </div>
                      }
                    </div>
                  }
                }
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-card>

        <!-- COLUMNA DERECHA: MAPA LEAFLET CON RUTA VIAL REAL -->
        <mat-card class="tc-card map-card">
          <div class="map-head">
            <h3>Mapa Interactivo de Despacho — Lima Metropolitana</h3>
            <span class="tc-pill indigo">
              <mat-icon>navigation</mat-icon>
              {{ rutaOptimizada()?.proveedorRuta || seguimiento()?.proveedorRuta || 'Enrutamiento Vial en Vivo' }}
            </span>
          </div>
          <div #limaMap class="leaflet-box" aria-label="Mapa interactivo de rutas en Lima Metropolitana"></div>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .logistics-grid { display: grid; grid-template-columns: 440px 1fr; gap: 20px; align-items: start; }
    .control-card { padding: 8px; }
    .tab-pad { padding: 16px 10px; display: flex; flex-direction: column; gap: 14px; }
    .full-w { width: 100%; }
    .route-actions { display: flex; gap: 8px; }
    .add-stop-box { display: flex; gap: 10px; align-items: center; }
    .add-stop-btn { height: 50px !important; flex-shrink: 0; }
    .stops-title { margin: 4px 0 0; font-size: 14px; color: var(--tc-indigo-deep); }
    .stop-card { padding: 13px; border: 1px solid var(--tc-border); border-radius: 12px; background: #fff; }
    .stop-head { display: flex; align-items: center; gap: 10px; }
    .stop-info { flex: 1; min-width: 0; }
    .stop-head small { display: block; color: var(--tc-muted); font-size: 11.5px; }
    .seq-badge {
      width: 28px; height: 28px; border-radius: 50%; background: var(--tc-indigo); color: #fff;
      display: grid; place-items: center; font-weight: 700; flex-shrink: 0; font-size: 13px;
    }
    .stop-btns { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
    .stop-btn { height: 36px !important; font-size: 12.5px !important; }
    .stop-done {
      display: flex; align-items: center; gap: 6px; margin-top: 9px;
      font-size: 12px; font-weight: 600; color: var(--tc-green);
    }
    .stop-done mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .opt-summary, .track-box {
      padding: 14px; border-radius: 12px; background: var(--tc-indigo-soft);
      border: 1px solid #cdd5f2; font-size: 13px;
    }
    .opt-title { display: flex; align-items: center; gap: 6px; color: var(--tc-indigo-deep); margin-bottom: 6px; }
    .opt-title mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--tc-indigo); }
    .opt-metrics { margin: 0 0 8px; }
    .clima-txt {
      display: flex; align-items: flex-start; gap: 8px;
      font-size: 12px; color: #1f5c3b; background: #e7f5ec; padding: 9px 11px; border-radius: 8px; margin-top: 8px;
    }
    .clima-txt mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--tc-green); flex-shrink: 0; margin-top: 1px; }
    .prox-alert {
      display: flex; align-items: center; gap: 8px;
      padding: 10px; border-radius: 8px; background: #fdeee8; color: #b9441f; margin-bottom: 10px;
    }
    .track-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 10px 0; }
    .track-metrics div { background: #fff; padding: 10px; border-radius: 8px; }
    .track-metrics small { display: block; color: var(--tc-muted); font-size: 11px; }
    .track-metrics strong { font-size: 18px; color: var(--tc-indigo); }
    .track-msg { font-weight: 600; color: var(--tc-indigo); margin-bottom: 4px; }
    .empty-mini { text-align: center; padding: 28px 16px; color: var(--tc-muted); }
    .empty-mini mat-icon { font-size: 36px; width: 36px; height: 36px; color: #94a0bc; }
    .map-card { padding: 18px; }
    .map-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px; }
    .map-head h3 { margin: 0; font-size: 16px; }
    .leaflet-box { height: 550px; width: 100%; border-radius: 12px; overflow: hidden; z-index: 1; }
    @media (max-width: 1020px) { .logistics-grid { grid-template-columns: 1fr; } .leaflet-box { height: 380px; } }
  `]
})
export class LogisticaComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly snack = inject(MatSnackBar);

  @ViewChild('limaMap') mapRef?: ElementRef<HTMLDivElement>;
  private map?: L.Map;
  private layerGroup?: L.LayerGroup;

  tabIndex = 0;
  rutaSeleccionadaId: number | null = null;
  pedidoParaAgregar = '';
  pedidoRastreadoId = '';

  readonly rutas = signal<RutaDespacho[]>([]);
  readonly rutaActual = signal<RutaDespacho | null>(null);
  readonly rutaOptimizada = signal<RutaOptimizada | null>(null);
  readonly todosPedidos = signal<Pedido[]>([]);
  readonly seguimiento = signal<SeguimientoEnvio | null>(null);

  canManageRoutes(): boolean {
    const r = this.auth.role();
    return r === 'CONDUCTOR' || r === 'ADMIN';
  }

  pedidosDisponiblesParaRuta(): Pedido[] {
    const actuales = new Set(
      (this.rutaActual()?.paradas || [])
        .filter((par) => par.estado !== 'REPROGRAMADO' && par.estado !== 'FALLIDO')
        .map((par) => par.idPedido)
    );
    return this.todosPedidos().filter(
      (p) => (p.estado === 'EN_CUSTODIA' || p.estado === 'EN_CAMINO') && !actuales.has(p.id)
    );
  }

  ngOnInit(): void {
    const pedidoParam = this.route.snapshot.queryParamMap.get('pedido');
    if (pedidoParam) {
      this.tabIndex = this.canManageRoutes() ? 1 : 0;
      this.pedidoRastreadoId = pedidoParam;
    }
    this.cargarDatos();
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  onTabChange(idx: number): void {
    if ((this.canManageRoutes() && idx === 1) || !this.canManageRoutes()) {
      if (this.pedidoRastreadoId) {
        this.rastrearPedido();
      }
    } else if (this.rutaSeleccionadaId) {
      this.optimizar(this.rutaSeleccionadaId);
    }
  }

  private initMap(): void {
    if (!this.mapRef?.nativeElement) return;
    this.map = L.map(this.mapRef.nativeElement).setView([-12.0653, -77.0124], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);
    this.layerGroup = L.layerGroup().addTo(this.map);

    if (this.rutaOptimizada()) {
      this.pintarRutaEnMapa(this.rutaOptimizada()!);
    } else if (this.seguimiento()) {
      this.pintarSeguimientoEnMapa(this.seguimiento()!);
    }
  }

  cargarDatos(): void {
    if (this.canManageRoutes()) {
      this.api.listarRutas().subscribe({
        next: (rs) => {
          this.rutas.set(rs);
          if (rs.length > 0 && !this.rutaSeleccionadaId) {
            this.rutaSeleccionadaId = rs[0].id!;
            this.rutaActual.set(rs[0]);
            if (this.tabIndex === 0) {
              this.optimizar(rs[0].id!);
            }
          } else if (this.rutaSeleccionadaId) {
            const found = rs.find((x) => x.id === this.rutaSeleccionadaId) || null;
            this.rutaActual.set(found);
          }
        }
      });
    }

    const rol = this.auth.role();
    const uid = this.auth.userId()!;
    const pedidosReq = rol === 'COMPRADOR'
      ? this.api.listarPedidosComprador(uid)
      : rol === 'FABRICANTE'
        ? this.api.listarPedidosFabricante(uid)
        : this.api.listarPedidos();

    pedidosReq.subscribe({
      next: (ps) => {
        this.todosPedidos.set(ps);
        if (!this.pedidoRastreadoId && ps.length > 0) {
          this.pedidoRastreadoId = ps[0].id;
        }
        if ((!this.canManageRoutes() || this.tabIndex === 1) && this.pedidoRastreadoId) {
          this.rastrearPedido();
        }
      }
    });
  }

  onSelectRuta(): void {
    const found = this.rutas().find((r) => r.id === this.rutaSeleccionadaId) || null;
    this.rutaActual.set(found);
    if (found?.id) this.optimizar(found.id);
  }

  crearNuevaRuta(): void {
    this.api.crearRuta({ idConductor: this.auth.userId()! }).subscribe({
      next: (r) => {
        this.snack.open(`Hoja de ruta #${r.id} creada`, 'OK', { duration: 3000 });
        this.rutaSeleccionadaId = r.id!;
        this.cargarDatos();
      },
      error: (err) => this.snack.open(err.error?.message || 'No se pudo crear la hoja de ruta', 'OK', { duration: 4000 })
    });
  }

  agregarParada(): void {
    if (!this.rutaSeleccionadaId || !this.pedidoParaAgregar) return;
    this.api.agregarParada(this.rutaSeleccionadaId, { idPedido: this.pedidoParaAgregar }).subscribe({
      next: () => {
        this.snack.open('Parada agregada y comprador notificado', 'OK', { duration: 3000 });
        this.pedidoParaAgregar = '';
        this.cargarDatos();
        if (this.rutaSeleccionadaId) this.optimizar(this.rutaSeleccionadaId);
      },
      error: (err) => this.snack.open(err.error?.message || 'No se pudo agregar la parada', 'OK', { duration: 3500 })
    });
  }

  marcarParada(idParada: number, estado: string): void {
    this.api.actualizarEstadoParada(idParada, estado).subscribe({
      next: () => {
        this.snack.open(`Parada marcada como ${estado}`, 'OK', { duration: 2500 });
        this.cargarDatos();
      },
      error: (err) => this.snack.open(err.error?.message || 'No se pudo actualizar la parada', 'OK', { duration: 3500 })
    });
  }

  optimizar(idRuta: number): void {
    this.api.optimizarRuta(idRuta).subscribe({
      next: (opt) => {
        this.rutaOptimizada.set(opt);
        this.pintarRutaEnMapa(opt);
      },
      error: (err) => this.snack.open(err.error?.message || 'No se pudo optimizar la ruta vial', 'OK', { duration: 3500 })
    });
  }

  omitirYRecalcular(idRuta: number, idParada: number): void {
    this.api.recalcularRuta(idRuta, idParada).subscribe({
      next: (opt) => {
        this.rutaOptimizada.set(opt);
        this.pintarRutaEnMapa(opt);
        this.snack.open('Ruta recalculada omitiendo la parada reprogramada', 'OK', { duration: 3500 });
        this.cargarDatos();
      },
      error: (err) => this.snack.open(err.error?.message || 'No se pudo recalcular la ruta', 'OK', { duration: 3500 })
    });
  }

  rastrearPedido(): void {
    if (!this.pedidoRastreadoId) return;
    this.api.obtenerSeguimientoPedido(this.pedidoRastreadoId).subscribe({
      next: (seg) => {
        this.seguimiento.set(seg);
        this.pintarSeguimientoEnMapa(seg);
      }
    });
  }

  private svgPin(bg: string, label: string): L.DivIcon {
    return L.divIcon({
      className: 'tc-map-pin',
      html: `<div style="width:30px;height:30px;border-radius:50%;background:${bg};color:#fff;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(17,24,58,0.35);display:grid;place-items:center;font-family:Poppins,sans-serif;font-weight:700;font-size:12px;">${label}</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
  }

  private svgTruckPin(): L.DivIcon {
    return L.divIcon({
      className: 'tc-map-pin',
      html: `<div style="width:34px;height:34px;border-radius:50%;background:#e96840;color:#fff;border:3px solid #fff;box-shadow:0 4px 14px rgba(233,104,64,0.45);display:grid;place-items:center;">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2a3 3 0 0 0 6 0h6a3 3 0 0 0 6 0h2v-5l-3-4zM6 18.5A1.5 1.5 0 1 1 6 15.5a1.5 1.5 0 0 1 0 3zm13.5-9 1.96 2.5H17V9.5h2.5zm-1.5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>
      </div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });
  }

  private pintarRutaEnMapa(opt: RutaOptimizada): void {
    if (!this.map || !this.layerGroup) return;
    this.layerGroup.clearLayers();

    const fallbackPts: L.LatLngExpression[] = [[opt.origenLat, opt.origenLon]];
    L.marker([opt.origenLat, opt.origenLon], { icon: this.svgPin('#1b2554', 'H') })
      .bindPopup(`<strong>Origen:</strong> ${opt.origenNombre}`)
      .addTo(this.layerGroup);

    for (const p of opt.paradasOrdenadas) {
      fallbackPts.push([p.latitud, p.longitud]);
      L.marker([p.latitud, p.longitud], { icon: this.svgPin('#e96840', String(p.secuencia)) })
        .bindPopup(`<strong>Parada #${p.secuencia}</strong><br>${p.nombreComprador}<br>${p.direccionEnvio}<br>ETA: ${p.etaMinutosAcumulado} min`)
        .addTo(this.layerGroup);
    }

    const roadCoords: L.LatLngExpression[] = (opt.geometriaRuta && opt.geometriaRuta.length > 1)
      ? opt.geometriaRuta
      : fallbackPts;

    if (roadCoords.length > 1) {
      L.polyline(roadCoords, { color: '#7a8bd9', weight: 8, opacity: 0.35, lineCap: 'round', lineJoin: 'round' }).addTo(this.layerGroup);
      const poly = L.polyline(roadCoords, { color: '#29366f', weight: 4.5, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }).addTo(this.layerGroup);
      this.map.fitBounds(poly.getBounds(), { padding: [44, 44] });
    }
  }

  private pintarSeguimientoEnMapa(s: SeguimientoEnvio): void {
    if (!this.map || !this.layerGroup) return;
    this.layerGroup.clearLayers();

    const origen: L.LatLngExpression = [s.origenLat, s.origenLon];
    const veh: L.LatLngExpression = [s.vehiculoLat, s.vehiculoLon];
    const dest: L.LatLngExpression = [s.destinoLat, s.destinoLon];

    const roadCoords: L.LatLngExpression[] = (s.geometriaRuta && s.geometriaRuta.length > 1)
      ? s.geometriaRuta
      : [origen, veh, dest];

    L.polyline(roadCoords, { color: '#7ccca0', weight: 8, opacity: 0.35, lineCap: 'round', lineJoin: 'round' }).addTo(this.layerGroup);
    const line = L.polyline(roadCoords, { color: '#2f9d61', weight: 4.5, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }).addTo(this.layerGroup);

    L.marker(origen, { icon: this.svgPin('#1b2554', 'O') })
      .bindPopup(`<strong>Taller Origen:</strong> ${s.origenTaller}`).addTo(this.layerGroup);
    L.marker(dest, { icon: this.svgPin('#2f9d61', 'D') })
      .bindPopup(`<strong>Destino Entrega:</strong> ${s.destinoEntrega}`).addTo(this.layerGroup);
    L.marker(veh, { icon: this.svgTruckPin() })
      .bindPopup(`<strong>Unidad en ruta</strong><br>Restante: ${s.distanciaRestanteKm} km (${s.etaMinutos} min)`)
      .addTo(this.layerGroup).openPopup();

    this.map.fitBounds(line.getBounds(), { padding: [50, 50] });
  }
}
