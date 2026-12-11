import { forwardRef, type ReactNode } from 'react';
import {
  InputAdornment,
  TextField,
  type TextFieldProps,
} from '@mui/material';
import { alpha } from '@mui/material/styles';

export type AppInputProps = Omit<TextFieldProps, 'variant'> & {
  /** Variante estandarizada del sistema de diseño */
  variant?: 'outlined' | 'filled' | 'standard';
  /** Elemento o ícono al inicio del campo */
  iconoInicio?: ReactNode;
  /** Elemento o ícono al final del campo */
  iconoFin?: ReactNode;
};

/**
 * Componente envoltorio estandarizado para campos de texto.
 * Centraliza bordes, tamaños táctiles para móvil (>=16px evita zoom en iOS) y estados de foco.
 */
export const AppInput = forwardRef<HTMLDivElement, AppInputProps>(
  function AppInput(
    {
      variant = 'outlined',
      size = 'medium',
      fullWidth = true,
      iconoInicio,
      iconoFin,
      slotProps,
      sx,
      ...restoProps
    },
    ref
  ) {
    const inputSlotExistente =
      typeof slotProps?.input === 'object' && slotProps.input !== null
        ? slotProps.input
        : {};

    return (
      <TextField
        ref={ref}
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        slotProps={{
          ...slotProps,
          input: {
            startAdornment: iconoInicio ? (
              <InputAdornment position="start">{iconoInicio}</InputAdornment>
            ) : undefined,
            endAdornment: iconoFin ? (
              <InputAdornment position="end">{iconoFin}</InputAdornment>
            ) : undefined,
            ...inputSlotExistente,
          },
        }}
        sx={[
          (tema) => ({
            '& .MuiOutlinedInput-root': {
              borderRadius: 2.5,
              backgroundColor:
                tema.palette.mode === 'dark'
                  ? alpha(tema.palette.common.white, 0.03)
                  : tema.palette.background.paper,
              transition: tema.transitions.create([
                'border-color',
                'box-shadow',
                'background-color',
              ]),
              '&.Mui-focused': {
                boxShadow: `0 0 0 3px ${alpha(tema.palette.primary.main, 0.16)}`,
              },
            },
          }),
          ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ]}
        {...restoProps}
      />
    );
  }
);
