import { useQuery } from '@tanstack/react-query';
import {
  CUOTAS_RESPALDO,
  FRATERNOS_RESPALDO,
  modulo2UsuariosService,
} from '../services/modulo2Usuarios.service';

export function usePadronFraternosQuery() {
  return useQuery({
    queryKey: ['modulo2-usuarios', 'padron-fraternos'],
    queryFn: () => modulo2UsuariosService.listarPadronFraternos(),
    initialData: FRATERNOS_RESPALDO,
  });
}

export function useEstadoAportesQuery() {
  return useQuery({
    queryKey: ['modulo2-usuarios', 'estado-aportes'],
    queryFn: () => modulo2UsuariosService.listarEstadoAportes(),
    initialData: CUOTAS_RESPALDO,
  });
}
