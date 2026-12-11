import type { ReactNode } from 'react';
import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
  type CardProps,
} from '@mui/material';
import { alpha } from '@mui/material/styles';

export type TamanoRellenoTarjeta = 'ninguno' | 'compacto' | 'normal' | 'amplio';

const MAPA_RELLENO_TARJETA: Record<TamanoRellenoTarjeta, number> = {
  ninguno: 0,
  compacto: 2,
  normal: 3,
  amplio: 4,
};

export interface AppCardProps extends Omit<CardProps, 'title'> {
  /** Título opcional renderizado en CardHeader */
  titulo?: ReactNode;
  /** Subtítulo descriptivo en CardHeader */
  subtitulo?: ReactNode;
  /** Ícono o avatar a la izquierda del encabezado */
  avatarCabecera?: ReactNode;
  /** Acciones contextuales en la esquina derecha del encabezado */
  accionCabecera?: ReactNode;
  /** Muestra un divisor sutil debajo del encabezado */
  conDivisorCabecera?: boolean;
  /** Nivel de espaciado interno en CardContent */
  relleno?: TamanoRellenoTarjeta;
  /** Pie de tarjeta opcional (botones o metadatos) */
  pie?: ReactNode;
  children: ReactNode;
}

/**
 * Tarjeta estandarizada del sistema de diseño.
 * Aplica sombras suaves en Modo Claro y bordes calibrados de alto contraste en Modo Oscuro.
 */
export function AppCard({
  titulo,
  subtitulo,
  avatarCabecera,
  accionCabecera,
  conDivisorCabecera = false,
  relleno = 'normal',
  pie,
  children,
  sx,
  ...restoProps
}: AppCardProps) {
  const tieneCabecera = Boolean(
    titulo || subtitulo || avatarCabecera || accionCabecera
  );
  const paddingValor = MAPA_RELLENO_TARJETA[relleno];

  return (
    <Card
      elevation={0}
      sx={[
        (tema) => ({
          borderRadius: 3,
          border: '1px solid',
          borderColor:
            tema.palette.mode === 'dark'
              ? alpha(tema.palette.common.white, 0.1)
              : alpha(tema.palette.common.black, 0.07),
          boxShadow:
            tema.palette.mode === 'dark'
              ? 'none'
              : '0 4px 20px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -2px rgba(15, 23, 42, 0.04)',
          backgroundColor: tema.palette.background.paper,
          overflow: 'hidden',
        }),
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...restoProps}
    >
      {tieneCabecera && (
        <>
          <CardHeader
            avatar={avatarCabecera}
            action={accionCabecera}
            title={titulo}
            subheader={subtitulo}
            slotProps={{
              title: { variant: 'h6', fontWeight: 700 },
              subheader: { variant: 'body2' },
            }}
            sx={{
              px: paddingValor || 3,
              pt: paddingValor || 2.5,
              pb: conDivisorCabecera ? 2 : 1,
            }}
          />
          {conDivisorCabecera && <Divider />}
        </>
      )}

      <CardContent
        sx={{
          p: paddingValor,
          '&:last-child': {
            pb: paddingValor,
          },
        }}
      >
        {children}
      </CardContent>

      {pie && (
        <>
          <Divider />
          <CardActions sx={{ px: paddingValor || 3, py: 1.75 }}>
            {pie}
          </CardActions>
        </>
      )}
    </Card>
  );
}
