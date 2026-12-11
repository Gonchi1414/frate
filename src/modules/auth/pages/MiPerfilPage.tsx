import { Avatar, Chip, Grid, Typography } from '@mui/material';
import { AppBox, AppCard, AppInput } from '@/shared/components/ui';
import { ETIQUETAS_ROL } from '@/shared/types/roles.types';
import { useAuth } from '../context/AuthContext';

export function MiPerfilPage() {
  const { usuario } = useAuth();

  if (!usuario) return null;

  return (
    <AppBox separacion="lg" sx={{ display: 'flex', flexDirection: 'column' }}>
      <AppBox>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          Mi Perfil
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Información de su cuenta institucional y afiliación activa (`auth`).
        </Typography>
      </AppBox>

      <AppCard conDivisorCabecera titulo="Datos Personales e Institucionales">
        <AppBox
          separacion="md"
          sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 3,
            flexWrap: 'wrap',
          }}
        >
          <Avatar
            src={usuario.avatarUrl}
            sx={{
              width: 64,
              height: 64,
              bgcolor: 'primary.main',
              fontSize: '1.35rem',
              fontWeight: 700,
            }}
          >
            {usuario.nombreCompleto.slice(0, 2).toUpperCase()}
          </Avatar>

          <AppBox>
            <Typography variant="h6">{usuario.nombreCompleto}</Typography>
            <AppBox
              separacion="xs"
              sx={{ display: 'flex', mt: 0.5, flexWrap: 'wrap' }}
            >
              <Chip
                label={
                  usuario.esSuperAdmin
                    ? ETIQUETAS_ROL[usuario.rol]
                    : (usuario.rolFraternidad ?? ETIQUETAS_ROL[usuario.rol])
                }
                color="primary"
                size="small"
              />
              <Chip
                label={usuario.fraternidadNombre}
                variant="outlined"
                size="small"
              />
            </AppBox>
          </AppBox>
        </AppBox>

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <AppInput
              label="Nombre completo"
              value={usuario.nombreCompleto}
              slotProps={{ input: { readOnly: true } }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <AppInput
              label="Correo electrónico"
              value={usuario.correo}
              slotProps={{ input: { readOnly: true } }}
            />
          </Grid>
        </Grid>
      </AppCard>
    </AppBox>
  );
}
