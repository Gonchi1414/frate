import { useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { Chip, Grid, Typography } from '@mui/material';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';

import { useAuth } from '@/modules/auth';
import {
  AppBox,
  AppButton,
  AppCard,
  AppDatePicker,
  AppInput,
} from '@/shared/components/ui';
import { ETIQUETAS_ROL } from '@/shared/types/roles.types';
import { useAppTheme } from '@/theme/ThemeContext';
import { PrevisualizadorTemasSuperAdmin } from '../components/PrevisualizadorTemasSuperAdmin';
import { useIndicadoresAdminQuery } from '../hooks/useIndicadoresAdminQuery';

export function ResumenGeneralPage() {
  const { usuario } = useAuth();
  const { perfilActivo } = useAppTheme();
  const { data: indicadores } = useIndicadoresAdminQuery();

  const [fechaCorte, setFechaCorte] = useState<Dayjs | null>(dayjs());
  const [busquedaRapida, setBusquedaRapida] = useState('');

  return (
    <AppBox separacion="lg" sx={{ display: 'flex', flexDirection: 'column' }}>
      <AppBox>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          Bienvenido, {usuario?.nombreCompleto.split(' ')[0]}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Panel operativo de <strong>{perfilActivo.label}</strong> • Rol activo:{' '}
          {usuario ? ETIQUETAS_ROL[usuario.rol] : ''}
        </Typography>
      </AppBox>

      {usuario?.rol === 'SUPER_ADMIN' && <PrevisualizadorTemasSuperAdmin />}

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <AppCard
            titulo="Fraternos Activos"
            subtitulo={`Gestión ${usuario?.resumenSesion.gestionVigente ?? '2026'}`}
            avatarCabecera={<GroupsRoundedIcon color="primary" />}
          >
            <Typography variant="h4" color="primary.main">
              {indicadores.fraternosActivos}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {indicadores.porcentajeHabilitados}% habilitados para actividades
              oficiales
            </Typography>
          </AppCard>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <AppCard
            titulo="Cumplimiento de Aportes"
            subtitulo="Recaudación mensual consolidada"
            avatarCabecera={
              <AccountBalanceWalletRoundedIcon color="secondary" />
            }
          >
            <AppBox
              separacion="sm"
              sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}
            >
              <Typography variant="h4">
                {indicadores.cumplimientoAportesPorcentaje}%
              </Typography>
              <Chip
                label="Al día"
                color="success"
                size="small"
                variant="outlined"
              />
            </AppBox>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Actualizado automáticamente con tesorería
            </Typography>
          </AppCard>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 4 }}>
          <AppCard
            titulo="Próxima Asamblea"
            subtitulo="Agenda institucional"
            avatarCabecera={<EventAvailableRoundedIcon color="info" />}
          >
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {indicadores.proximaAsambleaFecha}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {indicadores.proximaAsambleaLugar}
            </Typography>
          </AppCard>
        </Grid>
      </Grid>

      <AppCard
        titulo="Consulta Rápida de Movimientos"
        subtitulo="Filtre registros por fecha en español y criterio de búsqueda usando el sistema de diseño unificado."
        conDivisorCabecera
      >
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <AppInput
              label="Buscar fraterno o comprobante"
              placeholder="Ej. Carlos Mendoza o #REC-204"
              value={busquedaRapida}
              onChange={(e) => setBusquedaRapida(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 7, md: 4 }}>
            <AppDatePicker
              label="Fecha de corte"
              value={fechaCorte}
              onChange={(nuevaFecha) => setFechaCorte(nuevaFecha)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 5, md: 3 }}>
            <AppButton fullWidth>Consultar Registros</AppButton>
          </Grid>
        </Grid>
      </AppCard>
    </AppBox>
  );
}
