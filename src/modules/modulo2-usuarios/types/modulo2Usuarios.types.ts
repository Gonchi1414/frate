export type EstadoAfiliacionFraterno = 'Activo' | 'Pendiente' | 'Inactivo';

export interface FraternoItem {
  id: string;
  nombreCompleto: string;
  categoria: string;
  estado: EstadoAfiliacionFraterno;
}

export interface CuotaAporteItem {
  id: string;
  concepto: string;
  montoFormateado: string;
  pagado: boolean;
}
