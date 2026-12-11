import { useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { Grid, Typography } from '@mui/material';
import {
  AppBox,
  AppButton,
  AppCard,
  AppDatePicker,
  AppInput,
} from '@/shared/components/ui';

export function GestionDirectivaPage() {
  const [nombreGestion, setNombreGestion] = useState('Gestión Carnaval 2026');
  const [fechaApertura, setFechaApertura] = useState<Dayjs | null>(
    dayjs().startOf('year')
  );

  return (
    <AppBox separacion="lg" sx={{ display: 'flex', flexDirection: 'column' }}>
      <AppBox>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          Gestión y Directiva
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Configuración del periodo institucional y directorio vigente (`modulo1-admin`).
        </Typography>
      </AppBox>

      <AppCard
        titulo="Parámetros de la Gestión Vigente"
        subtitulo="Actualice las fechas oficiales y denominación del ciclo activo."
        conDivisorCabecera
      >
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <AppInput
              label="Denominación de la gestión"
              value={nombreGestion}
              onChange={(e) => setNombreGestion(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <AppDatePicker
              label="Fecha de apertura oficial"
              value={fechaApertura}
              onChange={(fecha) => setFechaApertura(fecha)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <AppButton>Guardar Parámetros</AppButton>
          </Grid>
        </Grid>
      </AppCard>
    </AppBox>
  );
}
