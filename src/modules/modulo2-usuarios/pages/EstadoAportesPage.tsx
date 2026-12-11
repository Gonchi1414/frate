import { Typography } from '@mui/material';
import { useAuth } from '@/modules/auth';
import { AppBox, AppCard } from '@/shared/components/ui';
import { ListaCuotasFraterno } from '../components/ListaCuotasFraterno';
import { useEstadoAportesQuery } from '../hooks/useModulo2UsuariosQueries';

export function EstadoAportesPage() {
  const { usuario } = useAuth();
  const { data: cuotas } = useEstadoAportesQuery();

  return (
    <AppBox separacion="lg" sx={{ display: 'flex', flexDirection: 'column' }}>
      <AppBox>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          Estado de Aportes
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Seguimiento financiero de la Gestión{' '}
          {usuario?.resumenSesion.gestionVigente ?? '2026'} (`modulo2-usuarios`).
        </Typography>
      </AppBox>

      <AppCard
        titulo="Detalle de Cuotas y Compromisos"
        subtitulo={`Titular: ${usuario?.nombreCompleto ?? ''}`}
        conDivisorCabecera
      >
        <ListaCuotasFraterno cuotas={cuotas} />
      </AppCard>
    </AppBox>
  );
}
