import { forwardRef } from 'react';
import { Box, type BoxProps } from '@mui/material';

export type TokenEspaciadoApp = 'ninguno' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Tokens de espaciado estandarizados (en unidades del tema MUI: 1 = 8px).
 */
export const TOKENS_ESPACIADO: Record<TokenEspaciadoApp, number> = {
  ninguno: 0,
  xs: 1,     // 8px
  sm: 1.5,   // 12px
  md: 2,     // 16px
  lg: 3,     // 24px
  xl: 4,     // 32px
};

export interface AppBoxProps extends BoxProps {
  /** Relleno interno uniforme (padding) basado en tokens de diseño */
  relleno?: TokenEspaciadoApp;
  /** Relleno horizontal (padding-inline) basado en tokens */
  rellenoX?: TokenEspaciadoApp;
  /** Relleno vertical (padding-block) basado en tokens */
  rellenoY?: TokenEspaciadoApp;
  /** Separación entre hijos flex/grid (gap) basada en tokens */
  separacion?: TokenEspaciadoApp;
}

/**
 * Contenedor estructural que envuelve Box de MUI aplicando tokens de espaciado consistentes.
 */
export const AppBox = forwardRef<HTMLDivElement, AppBoxProps>(function AppBox(
  { relleno, rellenoX, rellenoY, separacion, sx, ...restoProps },
  ref
) {
  return (
    <Box
      ref={ref}
      sx={[
        {
          ...(relleno !== undefined && { p: TOKENS_ESPACIADO[relleno] }),
          ...(rellenoX !== undefined && { px: TOKENS_ESPACIADO[rellenoX] }),
          ...(rellenoY !== undefined && { py: TOKENS_ESPACIADO[rellenoY] }),
          ...(separacion !== undefined && { gap: TOKENS_ESPACIADO[separacion] }),
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...restoProps}
    />
  );
});
