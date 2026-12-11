import { DatePicker, type DatePickerProps } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import 'dayjs/locale/es';

dayjs.locale('es');

export interface AppDatePickerProps
  extends Omit<DatePickerProps, 'slotProps' | 'value' | 'onChange'> {
  /** Valor controlado de fecha (instancia Dayjs o null) */
  value?: Dayjs | null;
  /** Callback al seleccionar una nueva fecha */
  onChange?: (valor: Dayjs | null) => void;
  /** Indica estado de error de validación */
  error?: boolean;
  /** Mensaje auxiliar o detalle del error debajo del selector */
  textoAyuda?: string;
  /** Tamaño del campo ('small' | 'medium') */
  tamano?: 'small' | 'medium';
  /** Ocupa el 100% del contenedor padre */
  anchoCompleto?: boolean;
  /** Permite extender slotProps de MUI X DatePicker */
  slotProps?: DatePickerProps['slotProps'];
}

/**
 * Selector de fechas estandarizado con soporte nativo en español (dayjs locale 'es')
 * y formato latinoamericano DD/MM/YYYY.
 */
export function AppDatePicker({
  format = 'DD/MM/YYYY',
  error = false,
  textoAyuda,
  tamano = 'medium',
  anchoCompleto = true,
  slotProps,
  ...restoProps
}: AppDatePickerProps) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <DatePicker
        format={format}
        slotProps={{
          ...slotProps,
          textField: {
            fullWidth: anchoCompleto,
            size: tamano,
            error,
            helperText: textoAyuda,
            ...(typeof slotProps?.textField === 'object' ? slotProps.textField : {}),
          },
        }}
        {...restoProps}
      />
    </LocalizationProvider>
  );
}
