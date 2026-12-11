import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs, { type Dayjs } from 'dayjs';
import { Grid, Typography } from '@mui/material';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';

import {
  AppBox,
  AppButton,
  AppCard,
  AppDatePicker,
  AppInput,
} from '@/shared/components/ui';
import { usePadronFraternosQuery } from '../hooks/useModulo2UsuariosQueries';

export interface FormularioFraternoPageProps {
  modoAccion: 'registrar' | 'actualizar';
}

/**
 * Vista de Nivel 1 en `modulo2-usuarios` para registrar o actualizar un fraterno.
 */
export function FormularioFraternoPage({
  modoAccion,
}: FormularioFraternoPageProps) {
  const navegar = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: fraternos } = usePadronFraternosQuery();

  const fraternoActual =
    modoAccion === 'actualizar'
      ? fraternos.find((item) => item.id === id)
      : undefined;

  const [nombreCompleto, setNombreCompleto] = useState(
    fraternoActual?.nombreCompleto ?? ''
  );
  const [categoria, setCategoria] = useState(
    fraternoActual?.categoria ?? 'Fraterno Titular'
  );
  const [fechaIngreso, setFechaIngreso] = useState<Dayjs | null>(dayjs());

  const manejarGuardar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    navegar('/usuarios/fraternos');
  };

  return (
    <AppBox separacion="lg" sx={{ display: 'flex', flexDirection: 'column' }}>
      <AppBox>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          {modoAccion === 'registrar'
            ? 'Registrar Nuevo Fraterno'
            : `Actualizar Fraterno${fraternoActual ? `: ${fraternoActual.nombreCompleto}` : ''}`}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Complete la ficha de afiliación correspondiente a `modulo2-usuarios`.
        </Typography>
      </AppBox>

      <AppCard titulo="Datos de Afiliación" conDivisorCabecera>
        <form onSubmit={manejarGuardar}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <AppInput
                label="Nombre completo"
                placeholder="Ej. Roberto Suárez Velasco"
                value={nombreCompleto}
                onChange={(e) => setNombreCompleto(e.target.value)}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <AppInput
                label="Categoría"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <AppDatePicker
                label="Fecha de incorporación"
                value={fechaIngreso}
                onChange={(nuevaFecha) => setFechaIngreso(nuevaFecha)}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <AppBox
                separacion="sm"
                sx={{ display: 'flex', justifyContent: 'flex-end' }}
              >
                <AppButton
                  variant="outlined"
                  color="inherit"
                  onClick={() => navegar('/usuarios/fraternos')}
                >
                  Cancelar
                </AppButton>
                <AppButton type="submit" startIcon={<SaveRoundedIcon />}>
                  {modoAccion === 'registrar'
                    ? 'Confirmar Registro'
                    : 'Actualizar Datos'}
                </AppButton>
              </AppBox>
            </Grid>
          </Grid>
        </form>
      </AppCard>
    </AppBox>
  );
}
