import { peticionHttp } from '@/shared/api/clienteHttp';
import type {
  IndicadoresGestionFraternidad,
  ParametrosGestionDirectiva,
} from '../types/modulo1Admin.types';

/**
 * Prefijo HTTP 1:1 con el módulo `modulo1-admin` del backend Express + Prisma.
 */
const RUTA_BASE_MODULO1 = '/modulo1-admin';

export const RESUMEN_INICIAL_RESPALDO: IndicadoresGestionFraternidad = {
  fraternosActivos: 148,
  porcentajeHabilitados: 92,
  cumplimientoAportesPorcentaje: 86.4,
  proximaAsambleaFecha: 'Viernes, 18 de Diciembre',
  proximaAsambleaLugar: 'Sede Social • 20:00 hrs',
};

export const modulo1AdminService = {
  async obtenerIndicadoresResumen(): Promise<IndicadoresGestionFraternidad> {
    try {
      return await peticionHttp<IndicadoresGestionFraternidad>(
        `${RUTA_BASE_MODULO1}/resumen`
      );
    } catch {
      return RESUMEN_INICIAL_RESPALDO;
    }
  },

  async actualizarParametrosGestion(
    datos: ParametrosGestionDirectiva
  ): Promise<ParametrosGestionDirectiva> {
    return peticionHttp<ParametrosGestionDirectiva>(
      `${RUTA_BASE_MODULO1}/gestion`,
      {
        method: 'PUT',
        cuerpo: datos,
      }
    );
  },
};
