import { ENV } from '@/config/env';

export class ErrorHttpApi extends Error {
  public readonly codigoEstado: number;
  public readonly detalles?: unknown;

  constructor(mensaje: string, codigoEstado: number, detalles?: unknown) {
    super(mensaje);
    this.name = 'ErrorHttpApi';
    this.codigoEstado = codigoEstado;
    this.detalles = detalles;
  }
}

export interface OpcionesPeticionHttp extends Omit<RequestInit, 'body'> {
  cuerpo?: unknown;
  /** Evita intentar POST /auth/refresh automáticamente si responde 401 */
  omitirRefresh?: boolean;
  /** Evita inyectar el header multi-tenant x-fraternidad-id */
  omitirFraternidad?: boolean;
  /** Controla si un fallo definitivo de sesión (401 tras refresh) notifica al contexto de auth */
  notificarSesionExpirada?: boolean;
}

const RUTA_REFRESH_SESION = '/auth/refresh';
const RUTAS_SIN_REFRESH = new Set([
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/logout-all',
]);

type ManejadorSesionExpirada = () => void;

let fraternidadActivaId: string | null = null;
let manejadorSesionExpirada: ManejadorSesionExpirada | null = null;
let promesaRefreshEnCurso: Promise<boolean> | null = null;
let generacionRefresh = 0;

/**
 * Mantiene en memoria (nunca en localStorage) el ID de fraternidad activa
 * para enviarlo automáticamente en el header multi-tenant `x-fraternidad-id`.
 */
export function establecerFraternidadActivaHttp(
  fraternidadId: string | null
): void {
  fraternidadActivaId = fraternidadId ? fraternidadId.trim() || null : null;
}

/**
 * Registra un callback global para limpiar la sesión en React cuando
 * el refresh token falla o es revocado definitivamente.
 */
export function registrarManejadorSesionExpirada(
  manejador: ManejadorSesionExpirada | null
): void {
  manejadorSesionExpirada = manejador;
}

/**
 * Ejecuta una única solicitud concurrente a `POST /api/auth/refresh` (single-flight lock).
 * Crítico para la rotación estricta del backend: evita enviar dos refreshes simultáneos
 * con el mismo refresh_token (lo cual dispararía la detección de reutilización y revocaría todas las sesiones).
 */
export async function refrescarSesionHttp(): Promise<boolean> {
  if (promesaRefreshEnCurso) {
    return promesaRefreshEnCurso;
  }

  promesaRefreshEnCurso = (async () => {
    try {
      const respuesta = await fetch(`${ENV.API_URL}${RUTA_REFRESH_SESION}`, {
        method: 'POST',
        credentials: 'include',
      });

      if (respuesta.ok) {
        generacionRefresh += 1;
        return true;
      }

      return false;
    } catch {
      return false;
    } finally {
      promesaRefreshEnCurso = null;
    }
  })();

  return promesaRefreshEnCurso;
}

function extraerMensajeErrorServidor(datos: unknown, codigoEstado: number): string {
  if (datos && typeof datos === 'object') {
    const registro = datos as Record<string, unknown>;
    const candidatos = [registro.error, registro.message, registro.mensaje];
    for (const candidato of candidatos) {
      if (typeof candidato === 'string' && candidato.trim().length > 0) {
        return candidato.trim();
      }
    }
  }
  return `Error en la solicitud (${codigoEstado})`;
}

async function ejecutarPeticion<TRespuesta>(
  endpoint: string,
  opciones: OpcionesPeticionHttp,
  yaReintentada: boolean
): Promise<TRespuesta> {
  const {
    cuerpo,
    omitirRefresh = false,
    omitirFraternidad = false,
    notificarSesionExpirada = true,
    headers,
    ...restoOpciones
  } = opciones;

  const rutaNormalizada = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const rutaSinQuery = rutaNormalizada.split('?')[0];
  const urlCompleta = `${ENV.API_URL}${rutaNormalizada}`;

  const cabeceras = new Headers(headers);
  if (cuerpo !== undefined && !cabeceras.has('Content-Type')) {
    cabeceras.set('Content-Type', 'application/json');
  }

  if (
    !omitirFraternidad &&
    fraternidadActivaId &&
    !cabeceras.has('x-fraternidad-id')
  ) {
    cabeceras.set('x-fraternidad-id', fraternidadActivaId);
  }

  const generacionInicial = generacionRefresh;

  let respuesta: Response;
  try {
    respuesta = await fetch(urlCompleta, {
      ...restoOpciones,
      credentials: 'include',
      headers: cabeceras,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ErrorHttpApi(
      'No fue posible conectar con el servidor. Verifique su conexión a internet o que el servicio API esté activo.',
      0
    );
  }

  const puedeIntentarRefresh =
    respuesta.status === 401 &&
    !yaReintentada &&
    !omitirRefresh &&
    !RUTAS_SIN_REFRESH.has(rutaSinQuery);

  if (puedeIntentarRefresh) {
    // Si otro request concurrente ya completó un refresh mientras este viajaba con cookie vencida,
    // reintentamos directamente con la nueva cookie sin disparar un segundo POST /auth/refresh.
    const refrescoExitoso =
      generacionRefresh > generacionInicial
        ? true
        : await refrescarSesionHttp();

    if (refrescoExitoso) {
      return ejecutarPeticion<TRespuesta>(endpoint, opciones, true);
    }

    if (notificarSesionExpirada) {
      manejadorSesionExpirada?.();
    }
  } else if (
    respuesta.status === 401 &&
    yaReintentada &&
    notificarSesionExpirada &&
    !RUTAS_SIN_REFRESH.has(rutaSinQuery)
  ) {
    manejadorSesionExpirada?.();
  }

  if (respuesta.status === 204) {
    return undefined as TRespuesta;
  }

  const esJson = respuesta.headers
    .get('content-type')
    ?.includes('application/json');
  const datos = esJson ? await respuesta.json().catch(() => null) : null;

  if (!respuesta.ok) {
    throw new ErrorHttpApi(
      extraerMensajeErrorServidor(datos, respuesta.status),
      respuesta.status,
      datos
    );
  }

  return datos as TRespuesta;
}

/**
 * Cliente HTTP ligero tipado sobre Fetch API.
 * Envía cookies `HttpOnly` con `credentials: 'include'`, inyecta `x-fraternidad-id`
 * desde memoria y gestiona la renovación única (single-flight) ante 401.
 */
export async function peticionHttp<TRespuesta>(
  endpoint: string,
  opciones: OpcionesPeticionHttp = {}
): Promise<TRespuesta> {
  return ejecutarPeticion<TRespuesta>(endpoint, opciones, false);
}
