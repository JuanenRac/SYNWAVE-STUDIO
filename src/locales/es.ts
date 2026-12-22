// SYNWAVE-STUDIO - src/locales/es.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// SYNWAVE - Studio texts, Spanish. GPL-3.0-or-later.
import type { Texts } from "./en";

export const es: Texts = {
  dashboard: "Panel", broadcast: "Emisión", profiles: "Perfiles", validation: "Validación", rf: "RF", analyzer: "Analizador",
  pa: "Amplificador", sync: "Sincronización", power: "Alimentación", network: "Red", alarms: "Alarmas", maintenance: "Mantenimiento",
  security: "Seguridad", pending: "Todavía sin implementar", language: "Idioma",

  loginTitle: "Acceso", loginIntro: "Usa un token del fichero de seguridad del servidor.",
  serverTooOld: "Este servidor no sabe decir de quién es el token. Actualiza SYNWAVE-SERVER.",
  token: "Token", remember: "Recordarme en este navegador",
  rememberHint: "Sin marcar, el token queda solo en memoria y desaparece al cerrar la página.",
  signIn: "Entrar", signingIn: "Entrando…", signOut: "Salir",

  connected: "En directo", reconnecting: "Canal en directo cerrado; se consulta cada 2 s", offline: "El servidor no responde",
  simulated: "Subsistema simulado: nada de esto es hardware real.", noTransmit: "Emisión inhibida. Ninguna acción de aquí inicia la emisión.",
  transmitterState: "Transmisor", rfCondition: "Condición RF", user: "Usuario", roleNote: "Solo se ofrece lo que tu rol puede hacer; el servidor comprueba cada orden.",
  criticalAlarms: "Alarmas críticas",
  role_viewer: "Observador", role_operator: "Operador", role_engineer: "Ingeniero", role_service: "Servicio técnico",
  role_administrator: "Administrador",
  muteState: "Petición de silencio", mute_REQUESTED: "Pedido, sin confirmar", mute_CONFIRMED: "Confirmado por una lectura", mute_UNCONFIRMED: "Sin confirmar: la RF puede no estar silenciada",
  mute_NO_REPORT: "Sin informe de confirmación de silencio", mute_UNKNOWN: "Desconocido",
  muteRequest: "Pedir silencio RF", muteConfirm: "¿Pedir al servidor que silencie la RF? Solo silencia; nunca inicia la emisión.",
  muteSent: "Silencio pedido. Comprueba la condición RF.", clearFault: "Borrar fallo",
  clearConfirm: "¿Borrar este fallo enclavado? El servidor solo lo hace si la causa ha desaparecido.",
  noConfigure: "Tu rol no puede cambiar la configuración.",

  tx_STOPPED: "Parado", tx_VALIDATING: "Validando", tx_PREPARING: "Preparando", tx_READY_MUTED: "Listo, silenciado",
  tx_TX_ACTIVE: "Emitiendo", tx_STOPPING: "Parando", tx_FAULT_MUTED: "Silenciado por fallo", tx_RECOVERY_REQUIRED: "Requiere recuperación",
  rf_MUTED: "Silenciada", rf_ACTIVE: "RF activa", "rf_FAULT-MUTED": "Silenciada por fallo", rf_UNKNOWN: "Desconocida",

  health: "Salud del subsistema", health_UNKNOWN: "Desconocida", health_STARTING: "Arrancando", health_ONLINE: "En línea",
  health_DEGRADED: "Degradada", health_WARNING: "Aviso", health_ERROR: "Error", health_CRITICAL: "Crítica",
  health_MAINTENANCE: "Mantenimiento", health_OFFLINE: "Fuera de línea",
  generation: "Generación de la configuración", blockers: "Condiciones de emisión que no se cumplen", noBlockers: "Ninguna",
  telemetry: "Telemetría", metric: "Medida", value: "Valor", quality: "Calidad", age: "Edad",
  notFresh: "Sin noticias recientes del servidor: lo que se ve es antiguo o desconocido.",
  statusPanel: "Estado del transmisor", moreAlarms: "Más alarmas activas en el área de Alarmas", readingsBad: "No utilizable", lastTelemetry: "Última telemetría",
  noTelemetry: "No se ha recibido telemetría", telemetryOld: "La telemetría es antigua: no te fíes de estos valores.",
  q_VALID: "Válido", q_STALE: "Caducado", q_INVALID: "No válido", q_UNAVAILABLE: "No disponible", q_SENSOR_FAULT: "Fallo de sensor",
  q_OUT_OF_RANGE: "Fuera de rango", q_SATURATED: "Saturado",

  activeAlarms: "Alarmas activas", closedAlarms: "Alarmas cerradas", noAlarms: "No hay alarmas", latched: "Enclavada",
  acknowledge: "Reconocer", acknowledgedBy: "Reconocida por", since: "Desde", sev_INFO: "Información", sev_WARNING: "Aviso",
  sev_ERROR: "Error", sev_CRITICAL: "Crítica",
  events: "Eventos", noEvents: "No hay eventos desde que empezó esta sesión", eventsGap: "Pueden faltar eventos en esta lista.",
  eventsNeedLive: "Los eventos llegan por el canal en directo, que ahora está cerrado.",

  configTitle: "Transacción de configuración",
  configIntro: "Una transacción completada solo cambia parámetros. Nunca arma ni emite.",
  currentSettings: "Ajustes en vigor", noSettings: "Ninguno", newTransaction: "Nueva transacción", settingName: "Nombre",
  settingType: "Tipo", type_number: "Número", type_text: "Texto", type_boolean: "Booleano", addRow: "Añadir ajuste", removeRow: "Quitar",
  create: "Crear",
  invalidSettings: "Los nombres empiezan por minúscula (letras, dígitos, _ y .), sin repetirse; cada valor debe corresponder a su tipo.",
  transaction: "Transacción", state: "Estado", baseGeneration: "Generación de partida", targetGeneration: "Generación de destino",
  deadline: "Caduca", report: "Informe de validación", blockedBy: "La aplicación la bloquea",
  commitConfirm: "¿Aplicar este cambio? Cambia parámetros y no emite.", confirm: "Confirmar", cancel: "Cancelar",

  cfg_CREATED: "Creada", cfg_STAGED: "Preparada para validar", cfg_VALIDATED: "Validada", cfg_PREPARED: "Preparada",
  cfg_COMMITTED: "Aplicada", cfg_COMPLETE: "Completada", cfg_REJECTED: "Rechazada", cfg_ABORTED: "Anulada", cfg_EXPIRED: "Caducada",
  cfg_ROLLBACK_REQUIRED: "Requiere deshacer",
  step_stage: "Cargar", step_validate: "Validar", step_prepare: "Preparar", step_commit: "Aplicar", step_abort: "Anular",
  result_PASS: "Superada", result_WARNING: "Aviso", result_BLOCK: "Bloquea", result_NOT_APPLICABLE: "No aplica",
  result_NOT_EVALUATED: "Sin evaluar",
  guard_VALIDATED_AND_PREPARED: "Validada y preparada", guard_NOT_EXPIRED: "No caducada", guard_SAME_BOOT: "Mismo arranque del servidor",
  guard_BASE_GENERATION: "Parte de la configuración en vigor", guard_TARGET_GENERATION: "Generación siguiente",
  guard_SAME_DIGEST: "Mismo contenido", guard_MUTE_CONFIRMED: "Silencio confirmado", guard_DISARMED: "Desarmado",
  guard_HARDWARE_COMPATIBLE: "Hardware compatible", guard_NO_LATCHED_FAULT: "Sin fallos enclavados",

  err_INVALID_SCHEMA: "El servidor no ha aceptado el contenido de la petición.", err_PAYLOAD_TOO_LARGE: "La petición es demasiado grande.",
  err_UNAUTHENTICATED: "El token no se ha aceptado.",
  err_PERMISSION_DENIED: "Rechazado: tu rol no puede hacerlo.",
  err_NOT_FOUND: "El servidor no lo tiene.", err_STALE_REVISION: "La configuración ha cambiado entretanto. Vuelve a empezar.",
  err_STALE_COMMAND: "Rechazado por su hora. Revisa el reloj de este ordenador.", err_ID_CONFLICT: "Ese identificador ya se ha usado.",
  err_INVALID_STATE: "El estado actual no lo permite.", err_INCOMPATIBLE_HARDWARE: "La validación no se ha superado.",
  err_INTERLOCK_OPEN: "No se cumple una condición de seguridad.", err_RESOURCE_EXHAUSTED: "El servidor no admite más ahora.",
  err_RATE_LIMITED: "Demasiados intentos fallidos. Espera un minuto.", err_BUSY: "El subsistema no responde.",
  err_INTERNAL_FAULT: "Fallo interno del servidor.",
  err_NETWORK: "El servidor no responde. No se sabe si la orden se ha aplicado; comprueba el estado.",
};
