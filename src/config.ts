/**
 * Configuración de integración con Google Sheets + Google Apps Script.
 *
 * - Si APPS_SCRIPT_URL está vacío (""), la aplicación opera en Modo Local
 *   guardando y leyendo respuestas en localStorage del navegador.
 * - Al completar APPS_SCRIPT_URL con la URL del Web App implementado, los
 *   resultados se enviarán vía POST (saveResult / saveContact) y el Modo
 *   Presentador consultará los totales vía GET.
 */
export const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwb0BwGt3iqaN7awiKQ9X35KuBAJuImdhphrlCuUyvgN5z_Qtquj6jNMfdFLqf0-WjU/exec";

/**
 * URL directa de la planilla de Google Sheets para abrir desde el botón
 * "Abrir Google Sheet" en el Modo Presentador.
 */
export const GOOGLE_SHEET_URL = "https://docs.google.com/spreadsheets/d/1B7rang6nivVVXeHebyP8n4UhAUKbEkEn6O1JoPDeRKo/edit?gid=0#gid=0";

/**
 * PIN de acceso para el Modo Presentador (proyector).
 */
export const PRESENTER_PIN = "2027";

/**
 * Clave de almacenamiento local para modo demostración / sin backend remoto.
 */
export const STORAGE_KEY = "itiers_fleet_maturity_records_v1";

/**
 * Clave de almacenamiento de la sesión actual del participante.
 */
export const SESSION_KEY = "itiers_fleet_maturity_session_id_v1";
