import { useNavigate } from 'react-router-dom';
import { Chip, Grid, Typography } from '@mui/material';
import AddBusinessRoundedIcon from '@mui/icons-material/AddBusinessRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';

import { AppBox, AppButton, AppCard } from '@/shared/components/ui';
import { useAppTheme } from '@/theme/ThemeContext';
import { THEME_COLORS, type IdentificadorTema } from '@/theme/themeColors';

export function FraternidadesAdminPage() {
  const navegar = useNavigate();
  const {
    perfilesDisponibles,
    temaActivo,
    establecerTemaPrevisualizacion,
  } = useAppTheme();

  return (
    <AppBox separacion="lg" sx={{ display: 'flex', flexDirection: 'column' }}>
      <AppBox
        separacion="md"
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <AppBox>
          <Typography variant="h4" sx={{ mb: 0.5 }}>
            Fraternidades Registradas
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Administración multi-tenant conectada a `modulo1-admin`.
          </Typography>
        </AppBox>

        <AppButton
          startIcon={<AddBusinessRoundedIcon />}
          onClick={() => navegar('/administracion/fraternidades/registrar')}
        >
          Registrar Fraternidad
        </AppButton>
      </AppBox>

      <Grid container spacing={2.5}>
        {perfilesDisponibles.map((item) => {
          const detalle = THEME_COLORS[item.id];
          const esActivo = temaActivo === item.id;

          return (
            <Grid key={item.id} size={{ xs: 12, md: 4 }}>
              <AppCard
                titulo={detalle.label}
                subtitulo={`Identificador: ${item.id}`}
                accionCabecera={
                  esActivo ? (
                    <Chip label="Tema activo" color="primary" size="small" />
                  ) : undefined
                }
                pie={
                  <AppBox separacion="xs" sx={{ display: 'flex', width: '100%', justifyContent: 'space-between' }}>
                    <AppButton
                      size="small"
                      variant={esActivo ? 'contained' : 'outlined'}
                      onClick={() =>
                        establecerTemaPrevisualizacion(
                          item.id as IdentificadorTema
                        )
                      }
                    >
                      {esActivo ? 'Previsualizando' : 'Previsualizar'}
                    </AppButton>
                    <AppButton
                      size="small"
                      variant="text"
                      startIcon={<EditRoundedIcon fontSize="small" />}
                      onClick={() =>
                        navegar(
                          `/administracion/fraternidades/actualizar/${item.id}`
                        )
                      }
                    >
                      Editar
                    </AppButton>
                  </AppBox>
                }
              >
                <AppBox
                  separacion="sm"
                  sx={{ display: 'flex', alignItems: 'center' }}
                >
                  <AppBox
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: detalle.light.primary,
                      border: '2px solid',
                      borderColor: 'divider',
                    }}
                  />
                  <AppBox
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: detalle.light.secondary,
                      border: '2px solid',
                      borderColor: 'divider',
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    Paleta calibrada Claro / Oscuro
                  </Typography>
                </AppBox>
              </AppCard>
            </Grid>
          );
        })}
      </Grid>
    </AppBox>
  );
}
