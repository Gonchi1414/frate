import { forwardRef, type ReactNode } from 'react';
import {
  Button,
  CircularProgress,
  type ButtonProps,
} from '@mui/material';

export interface AppButtonProps extends Omit<ButtonProps, 'loading'> {
  /** Muestra indicador de carga y deshabilita interacciones */
  loading?: boolean;
  /** Texto opcional mientras loading está activo (si se omite, conserva children) */
  textoCargando?: ReactNode;
}

/**
 * Botón estandarizado del sistema de diseño con gestión integrada de estado `loading`.
 * Previene múltiples envíos accidentales y mantiene proporciones táctiles en móviles.
 */
export const AppButton = forwardRef<HTMLButtonElement, AppButtonProps>(
  function AppButton(
    {
      loading = false,
      textoCargando,
      disabled = false,
      variant = 'contained',
      color = 'primary',
      startIcon,
      children,
      sx,
      ...restoProps
    },
    ref
  ) {
    const estaDeshabilitado = disabled || loading;

    return (
      <Button
        ref={ref}
        variant={variant}
        color={color}
        disabled={estaDeshabilitado}
        aria-busy={loading || undefined}
        startIcon={
          loading ? (
            <CircularProgress size={18} thickness={4.5} color="inherit" />
          ) : (
            startIcon
          )
        }
        sx={[
          {
            borderRadius: 2.5,
            fontWeight: 600,
            minHeight: 44,
            px: 2.5,
          },
          ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ]}
        {...restoProps}
      >
        {loading && textoCargando ? textoCargando : children}
      </Button>
    );
  }
);
