import { Chip, Divider, List, ListItem, ListItemText } from '@mui/material';
import { AppBox } from '@/shared/components/ui';
import type { CuotaAporteItem } from '../types/modulo2Usuarios.types';

export interface ListaCuotasFraternoProps {
  cuotas: ReadonlyArray<CuotaAporteItem>;
}

/**
 * Componente presentacional reutilizable dentro de `modulo2-usuarios`.
 */
export function ListaCuotasFraterno({ cuotas }: ListaCuotasFraternoProps) {
  return (
    <List disablePadding>
      {cuotas.map((cuota, indice) => (
        <AppBox key={cuota.id}>
          {indice > 0 && <Divider />}
          <ListItem
            sx={{ px: 0, py: 1.5 }}
            secondaryAction={
              <Chip
                label={cuota.pagado ? 'Cancelado' : 'Pendiente'}
                color={cuota.pagado ? 'success' : 'warning'}
                size="small"
              />
            }
          >
            <ListItemText
              primary={cuota.concepto}
              secondary={`Importe: ${cuota.montoFormateado}`}
              slotProps={{
                primary: { fontWeight: 600 },
              }}
            />
          </ListItem>
        </AppBox>
      ))}
    </List>
  );
}
