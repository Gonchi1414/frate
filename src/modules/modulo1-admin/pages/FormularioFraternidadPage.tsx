import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Grid, Typography } from '@mui/material';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';

import {
  AppBox,
  AppButton,
  AppCard,
  AppInput,
} from '@/shared/components/ui';
import { THEME_COLORS, existePerfilTema } from '@/theme/themeColors';

export interface FormularioFraternidadPageProps {
  modoAccion: 'registrar' | 'actualizar';
}

/**
 * Vista de Nivel 1 en `modulo1-admin` para registrar o actualizar una fraternidad.
 */
export function FormularioFraternidadPage({
  modoAccion,
}: FormularioFraternidadPageProps) {
  const navegar = useNavigate();
  const { id } = useParams<{ id: string }>();

  const perfilExistente =
    modoAccion === 'actualizar' && id && existePerfilTema(id)
      ? THEME_COLORS[id]
      : null;

  const [nombre, setNombre] = useState(perfilExistente?.label ?? '');
  const [identificador, setIdentificador] = useState(id ?? '');

  const manejarGuardar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    navegar('/administracion/fraternidades');
  };

  return (
    <AppBox separacion="lg" sx={{ display: 'flex', flexDirection: 'column' }}>
      <AppBox>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          {modoAccion === 'registrar'
            ? 'Registrar Nueva Fraternidad'
            : `Actualizar Fraternidad: ${perfilExistente?.label ?? id}`}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Complete los datos institucionales y el identificador de tema visual.
        </Typography>
      </AppBox>

      <AppCard
        titulo="Ficha Institucional"
        conDivisorCabecera
      >
        <form onSubmit={manejarGuardar}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 6 }}>
              <AppInput
                label="Nombre oficial de la fraternidad"
                placeholder="Ej. Fraternidad Soberbios"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AppInput
                label="Identificador de perfil visual (slug)"
                placeholder="Ej. rebeldes"
                value={identificador}
                onChange={(e) => setIdentificador(e.target.value)}
                disabled={modoAccion === 'actualizar'}
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <AppBox separacion="sm" sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <AppButton
                  variant="outlined"
                  color="inherit"
                  onClick={() => navegar('/administracion/fraternidades')}
                >
                  Cancelar
                </AppButton>
                <AppButton type="submit" startIcon={<SaveRoundedIcon />}>
                  {modoAccion === 'registrar'
                    ? 'Registrar Fraternidad'
                    : 'Guardar Cambios'}
                </AppButton>
              </AppBox>
            </Grid>
          </Grid>
        </form>
      </AppCard>
    </AppBox>
  );
}
