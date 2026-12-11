import { useQuery } from '@tanstack/react-query';
import {
  modulo1AdminService,
  RESUMEN_INICIAL_RESPALDO,
} from '../services/modulo1Admin.service';

/**
 * Hook de consulta para indicadores administrativos (`modulo1-admin`).
 */
export function useIndicadoresAdminQuery() {
  return useQuery({
    queryKey: ['modulo1-admin', 'indicadores-resumen'],
    queryFn: () => modulo1AdminService.obtenerIndicadoresResumen(),
    initialData: RESUMEN_INICIAL_RESPALDO,
  });
}
