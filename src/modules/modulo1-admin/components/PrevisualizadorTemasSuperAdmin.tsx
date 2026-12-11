import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
} from '@mui/material';
import PaletteRoundedIcon from '@mui/icons-material/PaletteRounded';

import { AppBox, AppButton, AppCard } from '@/shared/components/ui';
import { useAppTheme } from '@/theme/ThemeContext';
import type { IdentificadorTema } from '@/theme/themeColors';

/**
 * Componente exclusivo de `modulo1-admin` para que SUPER_ADMIN previsualice
 * la identidad visual de cualquier fraternidad tanto en móvil como en escritorio.
 */
export function PrevisualizadorTemasSuperAdmin() {
  const {
    temaActivo,
    temaPrevisualizacion,
    perfilesDisponibles,
    establecerTemaPrevisualizacion,
  } = useAppTheme();

  const manejarPrevisualizacion = (evento: SelectChangeEvent<string>) => {
    establecerTemaPrevisualizacion(evento.target.value as IdentificadorTema);
  };

  return (
    <AppCard
      titulo="Previsualizador Multi-Fraternidad (Super Administrador)"
      subtitulo="Inspeccione en tiempo real los logotipos, contrastes y barra de estado móvil de cada fraternidad registrada."
      avatarCabecera={<PaletteRoundedIcon color="primary" />}
    >
      <AppBox
        separacion="md"
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <FormControl fullWidth size="small" sx={{ maxWidth: { sm: 320 } }}>
          <InputLabel id="selector-tema-superadmin-label">
            Perfil visual de fraternidad
          </InputLabel>
          <Select
            labelId="selector-tema-superadmin-label"
            label="Perfil visual de fraternidad"
            value={temaPrevisualizacion ?? temaActivo}
            onChange={manejarPrevisualizacion}
          >
            {perfilesDisponibles.map((perfil) => (
              <MenuItem key={perfil.id} value={perfil.id}>
                {perfil.label} ({perfil.id})
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {temaPrevisualizacion && (
          <AppButton
            variant="outlined"
            onClick={() => establecerTemaPrevisualizacion(null)}
          >
            Restaurar perfil base
          </AppButton>
        )}
      </AppBox>
    </AppCard>
  );
}
