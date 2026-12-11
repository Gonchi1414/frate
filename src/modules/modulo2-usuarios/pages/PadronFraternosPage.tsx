import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Chip,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Tooltip,
  Typography,
} from '@mui/material';
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';

import { AppBox, AppButton, AppCard, AppInput } from '@/shared/components/ui';
import { usePadronFraternosQuery } from '../hooks/useModulo2UsuariosQueries';

export function PadronFraternosPage() {
  const navegar = useNavigate();
  const { data: fraternos } = usePadronFraternosQuery();
  const [filtro, setFiltro] = useState('');

  const fraternosFiltrados = fraternos.filter((item) =>
    item.nombreCompleto.toLowerCase().includes(filtro.trim().toLowerCase())
  );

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
            Padrón de Fraternos
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Administración de integrantes e historial por fraternidad (`modulo2-usuarios`).
          </Typography>
        </AppBox>

        <AppButton
          startIcon={<PersonAddAlt1RoundedIcon />}
          onClick={() => navegar('/usuarios/fraternos/registrar')}
        >
          Registrar Fraterno
        </AppButton>
      </AppBox>

      <AppCard titulo="Directorio Activo" conDivisorCabecera>
        <AppBox sx={{ mb: 2 }}>
          <AppInput
            label="Filtrar por nombre completo"
            placeholder="Escriba el nombre del integrante..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            iconoInicio={<SearchRoundedIcon fontSize="small" />}
          />
        </AppBox>

        <List disablePadding>
          {fraternosFiltrados.map((fraterno, indice) => (
            <AppBox key={fraterno.id}>
              {indice > 0 && <Divider />}
              <ListItem
                sx={{ px: 0, py: 1.5 }}
                secondaryAction={
                  <AppBox separacion="xs" sx={{ display: 'flex', alignItems: 'center' }}>
                    <Chip
                      label={fraterno.estado}
                      color={
                        fraterno.estado === 'Activo' ? 'success' : 'warning'
                      }
                      size="small"
                      variant="outlined"
                    />
                    <Tooltip title="Actualizar fraterno">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() =>
                          navegar(
                            `/usuarios/fraternos/actualizar/${fraterno.id}`
                          )
                        }
                        aria-label={`Actualizar ${fraterno.nombreCompleto}`}
                      >
                        <EditRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </AppBox>
                }
              >
                <ListItemText
                  primary={fraterno.nombreCompleto}
                  secondary={fraterno.categoria}
                  slotProps={{
                    primary: { fontWeight: 600 },
                  }}
                />
              </ListItem>
            </AppBox>
          ))}
        </List>
      </AppCard>
    </AppBox>
  );
}
