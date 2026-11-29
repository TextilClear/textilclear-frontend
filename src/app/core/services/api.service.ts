import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './auth.service';
import {
  AuditoriaLog,
  ClimaLimaExterno,
  Comprador,
  Custodia,
  Fabricante,
  GeocodificacionExterna,
  Lote,
  LoteRequest,
  Notificacion,
  OfertaRelampago,
  PageResponse,
  ParadaEntrega,
  Pedido,
  PedidoRequest,
  PrecioIaRequest,
  PrecioIaResponse,
  PreferenciaNotificacion,
  ReporteDashboard,
  ReporteVentaItem,
  Resena,
  ResumenReputacion,
  RutaDespacho,
  RutaOptimizada,
  SeguimientoEnvio,
  TipoCambioExterno
} from '../models/textilclear.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  // Lotes
  listarLotes(): Observable<Lote[]> {
    return this.http.get<Lote[]>(`${API_URL}/lotes`);
  }

  listarLotesDisponibles(): Observable<Lote[]> {
    return this.http.get<Lote[]>(`${API_URL}/lotes/disponibles`);
  }

  filtrarLotes(filtros: {
    search?: string;
    tipoProducto?: string;
    material?: string;
    distrito?: string;
    minCantidad?: number | null;
    minPrecio?: number | null;
    maxPrecio?: number | null;
    estado?: string;
    soloOfertas?: boolean;
  }): Observable<Lote[]> {
    let params = new HttpParams();
    Object.entries(filtros).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== false) {
        params = params.set(k, String(v));
      }
    });
    return this.http.get<Lote[]>(`${API_URL}/lotes/filtrar`, { params });
  }

  listarLotesPorFabricante(idFabricante: string): Observable<Lote[]> {
    return this.http.get<Lote[]>(`${API_URL}/lotes/fabricante/${idFabricante}`);
  }

  obtenerLote(id: string): Observable<Lote> {
    return this.http.get<Lote>(`${API_URL}/lotes/${id}`);
  }

  publicarLote(dto: LoteRequest): Observable<Lote> {
    return this.http.post<Lote>(`${API_URL}/lotes`, dto);
  }

  cambiarEstadoLote(id: string, nuevoEstado: string): Observable<Lote> {
    return this.http.patch<Lote>(`${API_URL}/lotes/${id}/estado`, null, {
      params: new HttpParams().set('nuevoEstado', nuevoEstado)
    });
  }

  calcularPrecioIa(dto: PrecioIaRequest): Observable<PrecioIaResponse> {
    return this.http.post<PrecioIaResponse>(`${API_URL}/lotes/calcular-precio-ia`, dto);
  }

  // Ofertas Relampago
  listarOfertasActivas(): Observable<OfertaRelampago[]> {
    return this.http.get<OfertaRelampago[]>(`${API_URL}/ofertas-relampago/activas`);
  }

  activarOferta(idLote: string, porcentajeDescuento: number, horasDuracion: number): Observable<OfertaRelampago> {
    return this.http.post<OfertaRelampago>(`${API_URL}/ofertas-relampago`, {
      idLote,
      porcentajeDescuento,
      horasDuracion
    });
  }

  cancelarOferta(id: number): Observable<OfertaRelampago> {
    return this.http.patch<OfertaRelampago>(`${API_URL}/ofertas-relampago/${id}/cancelar`, null);
  }

  // Pedidos & Custodia (Escrow)
  crearPedido(dto: PedidoRequest): Observable<Pedido> {
    return this.http.post<Pedido>(`${API_URL}/pedidos`, dto);
  }

  listarPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${API_URL}/pedidos`);
  }

  listarPedidosComprador(idComprador: string): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${API_URL}/pedidos/comprador/${idComprador}`);
  }

  listarPedidosFabricante(idFabricante: string): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${API_URL}/pedidos/fabricante/${idFabricante}`);
  }

  confirmarEntrega(idPedido: string): Observable<Pedido> {
    return this.http.post<Pedido>(`${API_URL}/pedidos/${idPedido}/confirmar-entrega`, null);
  }

  cancelarPedido(idPedido: string): Observable<Pedido> {
    return this.http.post<Pedido>(`${API_URL}/pedidos/${idPedido}/cancelar`, null);
  }

  abrirDisputa(idPedido: string, motivo: string): Observable<Pedido> {
    return this.http.post<Pedido>(`${API_URL}/pedidos/${idPedido}/disputar`, null, {
      params: new HttpParams().set('motivo', motivo)
    });
  }

  resolverDisputa(idPedido: string, resolucion: 'REEMBOLSAR' | 'LIBERAR'): Observable<Pedido> {
    return this.http.post<Pedido>(`${API_URL}/pedidos/${idPedido}/resolver-disputa`, null, {
      params: new HttpParams().set('resolucion', resolucion)
    });
  }

  listarCustodias(): Observable<Custodia[]> {
    return this.http.get<Custodia[]>(`${API_URL}/custodia`);
  }

  // Fabricantes & Compradores
  listarFabricantes(): Observable<Fabricante[]> {
    return this.http.get<Fabricante[]>(`${API_URL}/fabricantes`);
  }

  obtenerFabricante(id: string): Observable<Fabricante> {
    return this.http.get<Fabricante>(`${API_URL}/fabricantes/${id}`);
  }

  solicitarVerificacionRuc(id: string, documentoUrl: string): Observable<Fabricante> {
    return this.http.post<Fabricante>(`${API_URL}/fabricantes/${id}/solicitar-verificacion`, { documentoUrl });
  }

  cambiarEstadoVerificacion(id: string, nuevoEstado: string): Observable<Fabricante> {
    return this.http.patch<Fabricante>(`${API_URL}/fabricantes/${id}/estado-verificacion`, null, {
      params: new HttpParams().set('nuevoEstado', nuevoEstado)
    });
  }

  obtenerComprador(id: string): Observable<Comprador> {
    return this.http.get<Comprador>(`${API_URL}/compradores/${id}`);
  }

  // Logistica y Seguimiento
  listarRutas(): Observable<RutaDespacho[]> {
    return this.http.get<RutaDespacho[]>(`${API_URL}/logistica/rutas`);
  }

  crearRuta(dto: RutaDespacho): Observable<RutaDespacho> {
    return this.http.post<RutaDespacho>(`${API_URL}/logistica/rutas`, dto);
  }

  agregarParada(idRuta: number, dto: ParadaEntrega): Observable<ParadaEntrega> {
    return this.http.post<ParadaEntrega>(`${API_URL}/logistica/rutas/${idRuta}/paradas`, dto);
  }

  actualizarEstadoParada(idParada: number, nuevoEstado: string): Observable<ParadaEntrega> {
    return this.http.patch<ParadaEntrega>(`${API_URL}/logistica/paradas/${idParada}/estado`, null, {
      params: new HttpParams().set('nuevoEstado', nuevoEstado)
    });
  }

  optimizarRuta(idRuta: number): Observable<RutaOptimizada> {
    return this.http.post<RutaOptimizada>(`${API_URL}/logistica/rutas/${idRuta}/optimizar`, null);
  }

  recalcularRuta(idRuta: number, idParadaOmitida: number): Observable<RutaOptimizada> {
    return this.http.post<RutaOptimizada>(`${API_URL}/logistica/rutas/${idRuta}/recalcular`, null, {
      params: new HttpParams().set('idParadaOmitida', String(idParadaOmitida))
    });
  }

  obtenerSeguimientoPedido(idPedido: string): Observable<SeguimientoEnvio> {
    return this.http.get<SeguimientoEnvio>(`${API_URL}/logistica/seguimiento/pedido/${idPedido}`);
  }

  // Reseñas
  listarResenas(): Observable<Resena[]> {
    return this.http.get<Resena[]>(`${API_URL}/resenas`);
  }

  listarResenasFabricante(idFabricante: string): Observable<Resena[]> {
    return this.http.get<Resena[]>(`${API_URL}/resenas/fabricante/${idFabricante}`);
  }

  obtenerResumenReputacion(idFabricante: string): Observable<ResumenReputacion> {
    return this.http.get<ResumenReputacion>(`${API_URL}/resenas/fabricante/${idFabricante}/resumen`);
  }

  crearResena(dto: Resena): Observable<Resena> {
    return this.http.post<Resena>(`${API_URL}/resenas`, dto);
  }

  // Notificaciones y Preferencias (US08)
  listarNotificaciones(idUsuario: string): Observable<Notificacion[]> {
    return this.http.get<Notificacion[]>(`${API_URL}/notificaciones/usuario/${idUsuario}`);
  }

  contarNoLeidas(idUsuario: string): Observable<{ noLeidas: number }> {
    return this.http.get<{ noLeidas: number }>(`${API_URL}/notificaciones/usuario/${idUsuario}/no-leidas`);
  }

  marcarNotificacionLeida(id: number): Observable<Notificacion> {
    return this.http.patch<Notificacion>(`${API_URL}/notificaciones/${id}/leer`, null);
  }

  marcarTodasLeidas(idUsuario: string): Observable<unknown> {
    return this.http.patch(`${API_URL}/notificaciones/usuario/${idUsuario}/leer-todas`, null);
  }

  obtenerPreferenciasNotif(idUsuario: string): Observable<PreferenciaNotificacion> {
    return this.http.get<PreferenciaNotificacion>(`${API_URL}/notificaciones/preferencias/${idUsuario}`);
  }

  actualizarPreferenciasNotif(idUsuario: string, dto: PreferenciaNotificacion): Observable<PreferenciaNotificacion> {
    return this.http.put<PreferenciaNotificacion>(`${API_URL}/notificaciones/preferencias/${idUsuario}`, dto);
  }

  // Reportes y Analitica (US12)
  obtenerDashboard(idFabricante?: string): Observable<ReporteDashboard> {
    let params = new HttpParams();
    if (idFabricante) params = params.set('idFabricante', idFabricante);
    return this.http.get<ReporteDashboard>(`${API_URL}/reportes/dashboard`, { params });
  }

  obtenerReporteVentas(fechaInicio?: string, fechaFin?: string, idFabricante?: string): Observable<ReporteVentaItem[]> {
    let params = new HttpParams();
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);
    if (idFabricante) params = params.set('idFabricante', idFabricante);
    return this.http.get<ReporteVentaItem[]>(`${API_URL}/reportes/ventas`, { params });
  }

  descargarReporteCsv(fechaInicio?: string, fechaFin?: string, idFabricante?: string): Observable<Blob> {
    let params = new HttpParams();
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);
    if (idFabricante) params = params.set('idFabricante', idFabricante);
    return this.http.get(`${API_URL}/reportes/export/csv`, { params, responseType: 'blob' });
  }

  descargarReportePdf(fechaInicio?: string, fechaFin?: string, idFabricante?: string): Observable<Blob> {
    let params = new HttpParams();
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);
    if (idFabricante) params = params.set('idFabricante', idFabricante);
    return this.http.get(`${API_URL}/reportes/export/pdf`, { params, responseType: 'blob' });
  }

  // Auditoria
  listarAuditoria(tabla?: string, operacion?: string): Observable<AuditoriaLog[]> {
    if (tabla) return this.http.get<AuditoriaLog[]>(`${API_URL}/auditoria/tabla/${tabla}`);
    if (operacion) return this.http.get<AuditoriaLog[]>(`${API_URL}/auditoria/operacion/${operacion}`);
    return this.http.get<AuditoriaLog[]>(`${API_URL}/auditoria`);
  }

  // APIs Externas en Vivo
  obtenerTipoCambio(): Observable<TipoCambioExterno> {
    return this.http.get<TipoCambioExterno>(`${API_URL}/integraciones/tipo-cambio`);
  }

  geocodificarDireccion(direccion: string): Observable<GeocodificacionExterna> {
    return this.http.get<GeocodificacionExterna>(`${API_URL}/integraciones/geocodificar`, {
      params: new HttpParams().set('direccion', direccion)
    });
  }

  obtenerClimaLima(distrito: string): Observable<ClimaLimaExterno> {
    return this.http.get<ClimaLimaExterno>(`${API_URL}/integraciones/clima-lima`, {
      params: new HttpParams().set('distrito', distrito)
    });
  }

  // Endpoints Paginados del Servidor (SQL LIMIT/OFFSET en PostgreSQL)
  listarAuditoriaPaginado(tabla?: string, operacion?: string, page = 0, size = 10): Observable<PageResponse<AuditoriaLog>> {
    let params = new HttpParams().set('page', String(page)).set('size', String(size));
    if (tabla) params = params.set('tabla', tabla);
    if (operacion) params = params.set('operacion', operacion);
    return this.http.get<PageResponse<AuditoriaLog>>(`${API_URL}/auditoria/paginado`, { params });
  }

  filtrarLotesPaginado(filtros: {
    search?: string;
    tipoProducto?: string;
    material?: string;
    distrito?: string;
    minCantidad?: number | null;
    minPrecio?: number | null;
    maxPrecio?: number | null;
    estado?: string;
    soloOfertas?: boolean;
    page?: number;
    size?: number;
  }): Observable<PageResponse<Lote>> {
    let params = new HttpParams()
      .set('page', String(filtros.page ?? 0))
      .set('size', String(filtros.size ?? 6));
    Object.entries(filtros).forEach(([k, v]) => {
      if (k !== 'page' && k !== 'size' && v !== undefined && v !== null && v !== '' && v !== false) {
        params = params.set(k, String(v));
      }
    });
    return this.http.get<PageResponse<Lote>>(`${API_URL}/lotes/filtrar/paginado`, { params });
  }

  listarPedidosPaginado(opts: { idComprador?: string; idFabricante?: string; page?: number; size?: number }): Observable<PageResponse<Pedido>> {
    let params = new HttpParams()
      .set('page', String(opts.page ?? 0))
      .set('size', String(opts.size ?? 5));
    if (opts.idComprador) params = params.set('idComprador', opts.idComprador);
    if (opts.idFabricante) params = params.set('idFabricante', opts.idFabricante);
    return this.http.get<PageResponse<Pedido>>(`${API_URL}/pedidos/paginado`, { params });
  }

  obtenerReporteVentasPaginado(fechaInicio?: string, fechaFin?: string, idFabricante?: string, page = 0, size = 10): Observable<PageResponse<ReporteVentaItem>> {
    let params = new HttpParams().set('page', String(page)).set('size', String(size));
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);
    if (idFabricante) params = params.set('idFabricante', idFabricante);
    return this.http.get<PageResponse<ReporteVentaItem>>(`${API_URL}/reportes/ventas/paginado`, { params });
  }

  listarNotificacionesPaginado(idUsuario: string, page = 0, size = 5): Observable<PageResponse<Notificacion>> {
    const params = new HttpParams().set('page', String(page)).set('size', String(size));
    return this.http.get<PageResponse<Notificacion>>(`${API_URL}/notificaciones/usuario/${idUsuario}/paginado`, { params });
  }

  listarResenasPaginado(page = 0, size = 6): Observable<PageResponse<Resena>> {
    const params = new HttpParams().set('page', String(page)).set('size', String(size));
    return this.http.get<PageResponse<Resena>>(`${API_URL}/resenas/paginado`, { params });
  }

  listarOfertasActivasPaginado(page = 0, size = 6): Observable<PageResponse<OfertaRelampago>> {
    const params = new HttpParams().set('page', String(page)).set('size', String(size));
    return this.http.get<PageResponse<OfertaRelampago>>(`${API_URL}/ofertas-relampago/activas/paginado`, { params });
  }

  listarFabricantesPaginado(page = 0, size = 10): Observable<PageResponse<Fabricante>> {
    const params = new HttpParams().set('page', String(page)).set('size', String(size));
    return this.http.get<PageResponse<Fabricante>>(`${API_URL}/fabricantes/paginado`, { params });
  }
}
