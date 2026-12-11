import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Box, Container } from '@mui/material';

import { REGISTRO_RUTAS_MODULOS } from '@/config/navigation';
import { AppBreadcrumbs } from '@/shared/components/ui';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

/**
 * Layout principal Mobile-First y 100% Responsive.
 * Integra navegación lateral por rol, barra superior y Breadcrumbs automáticos de 2 niveles.
 */
export function MainLayout() {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [sidebarColapsado, setSidebarColapsado] = useState(false);

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100dvh',
        backgroundColor: 'background.default',
      }}
    >
      <Sidebar
        abiertoMovil={menuMovilAbierto}
        alAbrirMovil={() => setMenuMovilAbierto(true)}
        alCerrarMovil={() => setMenuMovilAbierto(false)}
        colapsadoEscritorio={sidebarColapsado}
        alAlternarColapsoEscritorio={() =>
          setSidebarColapsado((anterior) => !anterior)
        }
      />

      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <Topbar alAbrirMenuMovil={() => setMenuMovilAbierto(true)} />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            py: { xs: 2.5, sm: 3, md: 3.5 },
            px: { xs: 2, sm: 3, md: 4 },
            pb: {
              xs: 'calc(24px + env(safe-area-inset-bottom, 0px))',
              md: 4,
            },
          }}
        >
          <Container maxWidth="xl" disableGutters>
            {/* Breadcrumbs de máximo 2 niveles alimentados por el mapeo de rutas */}
            <AppBreadcrumbs mapeo={REGISTRO_RUTAS_MODULOS} />
            <Outlet />
          </Container>
        </Box>
      </Box>
    </Box>
  );
}
