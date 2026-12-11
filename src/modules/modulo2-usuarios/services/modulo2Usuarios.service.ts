import { peticionHttp } from '@/shared/api/clienteHttp';
import type {
  CuotaAporteItem,
  FraternoItem,
} from '../types/modulo2Usuarios.types';

/**
 * Prefijo HTTP 1:1 con el módulo `modulo2-usuarios` del backend Express + Prisma.
 */
const RUTA_BASE_MODULO2 = '/modulo2-usuarios';

export const FRATERNOS_RESPALDO: FraternoItem[] = [
  {
    id: '1',
    nombreCompleto: 'Carlos Mendoza Rojas',
    categoria: 'Socio Fundador',
    estado: 'Activo',
  },
  {
    id: '2',
    nombreCompleto: 'Lucía Vargas Quiroga',
    categoria: 'Fraterna Titular',
    estado: 'Activo',
  },
  {
    id: '3',
    nombreCompleto: 'Javier Torrez Justiniano',
    categoria: 'Fraterno Aspirante',
    estado: 'Pendiente',
  },
];

export const CUOTAS_RESPALDO: CuotaAporteItem[] = [
  {
    id: 'c1',
    concepto: 'Cuota Ordinaria - Octubre',
    montoFormateado: 'Bs 250',
    pagado: true,
  },
  {
    id: 'c2',
    concepto: 'Cuota Ordinaria - Noviembre',
    montoFormateado: 'Bs 250',
    pagado: true,
  },
  {
    id: 'c3',
    concepto: 'Cuota Extraordinaria Indumentaria',
    montoFormateado: 'Bs 400',
    pagado: false,
  },
];

export const modulo2UsuariosService = {
  async listarPadronFraternos(): Promise<FraternoItem[]> {
    try {
      return await peticionHttp<FraternoItem[]>(
        `${RUTA_BASE_MODULO2}/fraternos`
      );
    } catch {
      return FRATERNOS_RESPALDO;
    }
  },

  async listarEstadoAportes(): Promise<CuotaAporteItem[]> {
    try {
      return await peticionHttp<CuotaAporteItem[]>(
        `${RUTA_BASE_MODULO2}/aportes`
      );
    } catch {
      return CUOTAS_RESPALDO;
    }
  },
};
