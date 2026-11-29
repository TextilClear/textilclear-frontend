export interface AuthResponse {
  token: string;
  tipoToken: string;
  idUsuario: string;
  correo: string;
  rol: 'FABRICANTE' | 'COMPRADOR' | 'CONDUCTOR' | 'ADMIN';
  nombreVisible?: string;
  distrito?: string;
  estadoVerificacion?: string;
  mensaje?: string;
}

export interface LoginRequest {
  correo: string;
  contrasena: string;
}

export interface RegisterRequest {
  correo: string;
  contrasena: string;
  telefono: string;
  rol: 'FABRICANTE' | 'COMPRADOR' | 'CONDUCTOR';
  ruc?: string;
  razonSocial?: string;
  direccionTaller?: string;
  distrito?: string;
  documentoUrl?: string;
  nombreCompleto?: string;
  dniORuc?: string;
  direccionEntrega?: string;
}

export interface Fabricante {
  idUsuario: string;
  ruc: string;
  razonSocial: string;
  direccionTaller: string;
  distrito: string;
  estadoVerificacion: 'PENDIENTE' | 'VERIFICADO' | 'RECHAZADO';
  documentoUrl?: string;
  estado: string;
}

export interface Comprador {
  idUsuario: string;
  nombreCompleto: string;
  dniORuc: string;
  direccionEntrega: string;
  estado: string;
}

export interface OfertaRelampago {
  id: number;
  idLote: string;
  tituloLote: string;
  precioOriginal: number;
  porcentajeDescuento: number;
  precioConDescuento: number;
  fechaExpiracion: string;
  estado: 'ACTIVA' | 'FINALIZADA' | 'CANCELADA';
  estaExpirada: boolean;
}

export interface Lote {
  id: string;
  idFabricante: string;
  razonSocialFabricante: string;
  distritoFabricante: string;
  fabricanteVerificado: boolean;
  calificacionPromedio: number;
  totalResenas: number;
  titulo: string;
  tipoProducto: string;
  material: string;
  cantidad: number;
  precioUnitario: number;
  precioTotal: number;
  precioSugeridoIa?: number;
  precioUnitarioUsd?: number;
  estado: 'DISPONIBLE' | 'RESERVADO' | 'VENDIDO' | 'PAUSADO';
  fechaCreacion: string;
  imagenes: string[];
  ofertaActiva?: OfertaRelampago | null;
}

export interface LoteRequest {
  idFabricante: string;
  titulo: string;
  tipoProducto: string;
  material: string;
  cantidad: number;
  precioUnitario: number;
  precioSugeridoIa?: number;
  imagenesUrls?: string[];
}

export interface PrecioIaRequest {
  tipoProducto: string;
  material: string;
  cantidad: number;
  precioBase: number;
}

export interface PrecioIaResponse {
  precioSugeridoUnitario: number;
  rangoMinimo: number;
  rangoMaximo: number;
  porcentajeDescuentoSugerido: number;
  precioSugeridoUsd: number;
  tipoCambioPenUsd: number;
  fuenteTipoCambio: string;
  mercadoReferencial: string;
  explicacion: string;
}

export interface PedidoRequest {
  idComprador: string;
  idLote: string;
  direccionEnvio: string;
  costoEnvio?: number;
}

export interface Pedido {
  id: string;
  idComprador: string;
  nombreComprador: string;
  idFabricante: string;
  idLote: string;
  tituloLote: string;
  materialLote: string;
  cantidadLote: number;
  razonSocialFabricante: string;
  distritoFabricante: string;
  direccionEnvio: string;
  costoEnvio: number;
  montoTotal: number;
  estado: 'EN_ESPERA_PAGO' | 'EN_CUSTODIA' | 'EN_CAMINO' | 'ENTREGADO' | 'DISPUTADO' | 'CANCELADO';
  fechaCreacion: string;
  estadoCustodia: 'RETENIDO' | 'LIBERADO' | 'REEMBOLSADO' | 'NO_ASIGNADA';
  referenciaPasarela?: string;
  tieneResena?: boolean;
}

export interface Custodia {
  id: string;
  idPedido: string;
  montoRetenido: number;
  estado: string;
  referenciaPasarela: string;
  fechaLiberacion?: string;
}

export interface ParadaEntrega {
  id?: number;
  idRuta?: number;
  idPedido: string;
  secuenciaParada?: number;
  estado?: string;
  direccionEnvio?: string;
  nombreComprador?: string;
}

export interface RutaDespacho {
  id?: number;
  idConductor: string;
  correoConductor?: string;
  fechaAsignada?: string;
  estado?: string;
  paradas?: ParadaEntrega[];
}

export interface ClimaLimaExterno {
  proveedor: string;
  distrito: string;
  latitud: number;
  longitud: number;
  temperaturaCelsius: number;
  humedadPorcentaje: number;
  precipitacionMm: number;
  vientoKmh: number;
  condicion: string;
  recomendacionDespachoTextil: string;
  estadoConexion: string;
}

export interface RutaOptimizada {
  idRuta: number;
  origenNombre: string;
  origenLat: number;
  origenLon: number;
  distanciaTotalKm: number;
  tiempoEstimadoMinutos: number;
  algoritmoAplicado: string;
  proveedorRuta?: string;
  geometriaRuta?: [number, number][];
  climaLima: ClimaLimaExterno;
  paradasOrdenadas: {
    idParada: number;
    idPedido: string;
    secuencia: number;
    estado: string;
    nombreComprador: string;
    direccionEnvio: string;
    latitud: number;
    longitud: number;
    distanciaDesdeAnteriorKm: number;
    etaMinutosAcumulado: number;
  }[];
}

export interface SeguimientoEnvio {
  idPedido: string;
  estadoPedido: string;
  estadoParada: string;
  idRuta?: number;
  correoConductor: string;
  secuenciaParada?: number;
  origenTaller: string;
  origenLat: number;
  origenLon: number;
  destinoEntrega: string;
  destinoLat: number;
  destinoLon: number;
  vehiculoLat: number;
  vehiculoLon: number;
  distanciaRestanteKm: number;
  etaMinutos: number;
  alertaProximidad500m: boolean;
  mensajeSeguimiento: string;
  proveedorRuta?: string;
  geometriaRuta?: [number, number][];
  climaDestino: ClimaLimaExterno;
}

export interface Resena {
  id?: number;
  idPedido: string;
  idFabricante: string;
  idComprador: string;
  nombreComprador?: string;
  razonSocialFabricante?: string;
  calificacion: number;
  comentario: string;
  estado?: string;
  fechaCreacion?: string;
}

export interface ResumenReputacion {
  idFabricante: string;
  razonSocial: string;
  distrito: string;
  estadoVerificacion: string;
  promedioCalificacion: number;
  totalResenas: number;
  cincoEstrellas: number;
  cuatroEstrellas: number;
  tresEstrellas: number;
  dosEstrellas: number;
  unaEstrella: number;
}

export interface AuditoriaLog {
  id: number;
  idUsuario?: string;
  correoUsuario: string;
  nombreTabla: string;
  idRegistroAfectado: string;
  tipoOperacion: string;
  datosAnteriores?: string;
  datosNuevos?: string;
  direccionIp: string;
  estado: string;
  fechaHora: string;
}

export interface Notificacion {
  id: number;
  idUsuario: string;
  titulo: string;
  mensaje: string;
  tipo: string;
  idReferencia?: string;
  leida: boolean;
  fechaCreacion: string;
}

export interface PreferenciaNotificacion {
  idUsuario?: string;
  ofertasRelampagoActivas: boolean;
  alertasEnvioActivas: boolean;
  alertasCustodiaActivas: boolean;
  materialesInteres: string;
  fechaActualizacion?: string;
}

export interface ReporteDashboard {
  totalLotes: number;
  lotesDisponibles: number;
  lotesReservados: number;
  lotesVendidos: number;
  totalPedidos: number;
  pedidosEntregados: number;
  pedidosEnCustodia: number;
  pedidosEnCamino: number;
  pedidosDisputados: number;
  ofertasRelampagoActivas: number;
  ingresosLiberados: number;
  fondosEnCustodia: number;
  valorInventarioActivo: number;
  unidadesLiquidadas: number;
  calificacionPromedioGlobal: number;
  tipoCambioPenUsd: number;
  lotesPorMaterial: Record<string, number>;
  ingresosPorDistrito: Record<string, number>;
  pedidosPorEstado: Record<string, number>;
  rankingFabricantes: {
    idFabricante: string;
    razonSocial: string;
    distrito: string;
    estadoVerificacion: string;
    lotesVendidos: number;
    ingresosLiberados: number;
    calificacionPromedio: number;
    totalResenas: number;
  }[];
}

export interface ReporteVentaItem {
  idPedido: string;
  fecha: string;
  tituloLote: string;
  material: string;
  cantidad: number;
  fabricante: string;
  comprador: string;
  estadoPedido: string;
  estadoCustodia: string;
  montoTotal: number;
  referenciaPasarela: string;
}

export interface TipoCambioExterno {
  proveedor: string;
  monedaBase: string;
  tasaUsd: number;
  tasaEur: number;
  tasaBrl: number;
  tasaMxn: number;
  tasas: Record<string, number>;
  ultimaActualizacion: string;
  estadoConexion: string;
}

export interface GeocodificacionExterna {
  proveedor: string;
  consulta: string;
  direccionNormalizada: string;
  latitud: number;
  longitud: number;
  estadoConexion: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
