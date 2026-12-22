// =============================================================================
// FECHAS Y MESES
// -----------------------------------------------------------------------------
// La app guarda las fechas como textos sencillos para evitar problemas de zonas
// horarias:
//   - Un MES se escribe 'AAAA-MM'      → por ejemplo '2026-12'
//   - Una FECHA se escribe 'AAAA-MM-DD' → por ejemplo '2026-12-01'
// Estos textos además se ordenan bien alfabéticamente ('2026-01' < '2026-12').
// Los nombres de meses y días salen en el idioma elegido (español o inglés).
// =============================================================================

// Idioma actual de la app.
import { idiomaDeLaApp } from './idioma/traducir';

// Nombres de los meses en español; la posición 0 es enero y la 11 diciembre.
const NOMBRES_MES_ES = [
  'enero', // Mes 1.
  'febrero', // Mes 2.
  'marzo', // Mes 3.
  'abril', // Mes 4.
  'mayo', // Mes 5.
  'junio', // Mes 6.
  'julio', // Mes 7.
  'agosto', // Mes 8.
  'septiembre', // Mes 9.
  'octubre', // Mes 10.
  'noviembre', // Mes 11.
  'diciembre', // Mes 12.
];

// Nombres de los meses en inglés (en inglés siempre van con mayúscula).
const NOMBRES_MES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Nombres de los días de la semana; JavaScript empieza a contar por el domingo (0).
const NOMBRES_DIA_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
// Los mismos en inglés.
const NOMBRES_DIA_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// ¿Está la app en inglés?
const enIngles = () => idiomaDeLaApp() === 'en';

// Nombres de los meses en el idioma actual (posición 0 = enero).
export function nombresMes(): string[] {
  // Lista del idioma elegido.
  return enIngles() ? NOMBRES_MES_EN : NOMBRES_MES_ES;
}

// Pone un nombre de mes "dentro de una frase": en español va en minúscula
// ("Balance de diciembre"); en inglés se queda con mayúscula ("December balance").
export function mesEnFrase(texto: string): string {
  // Solo en español se pasa a minúscula.
  return enIngles() ? texto : texto.toLowerCase();
}

// Añade un cero delante de los números de una cifra: 5 → '05', 12 → '12'.
function dosCifras(numero: number): string {
  // padStart rellena por la izquierda con '0' hasta tener 2 caracteres.
  return String(numero).padStart(2, '0');
}

// Pone en mayúscula la primera letra de un texto: 'diciembre' → 'Diciembre'.
export function capitalizar(texto: string): string {
  // Tomamos la primera letra en mayúscula y le pegamos el resto sin cambios.
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Separa un mes 'AAAA-MM' en sus números: '2026-12' → { anio: 2026, mes: 12 }.
export function partesMes(mes: string): { anio: number; mes: number } {
  // split('-') corta el texto por el guion y map(Number) convierte cada trozo en número.
  const [anio, numeroMes] = mes.split('-').map(Number);
  // Devolvemos ambos números en un objeto.
  return { anio, mes: numeroMes };
}

// Convierte un objeto Date de JavaScript en una fecha de texto 'AAAA-MM-DD'.
export function aFechaTexto(fecha: Date): string {
  // getFullYear da el año, getMonth el mes (empezando en 0) y getDate el día.
  return `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`;
}

// Convierte una fecha de texto 'AAAA-MM-DD' en un objeto Date (a mediodía, hora local).
export function aDate(fechaTexto: string): Date {
  // Separamos año, mes y día y los convertimos en números.
  const [anio, mes, dia] = fechaTexto.split('-').map(Number);
  // Creamos la fecha a las 12:00 para que un cambio de horario no mueva el día.
  return new Date(anio, mes - 1, dia, 12);
}

// Devuelve la fecha de hoy como texto. "ahora" se puede pasar para hacer pruebas.
export function hoyTexto(ahora: Date = new Date()): string {
  // Reutilizamos la conversión de Date a texto.
  return aFechaTexto(ahora);
}

// Devuelve el mes de una fecha: '2026-12-05' → '2026-12'.
export function mesDeFecha(fechaTexto: string): string {
  // Los 7 primeros caracteres de 'AAAA-MM-DD' son justo 'AAAA-MM'.
  return fechaTexto.slice(0, 7);
}

// Devuelve el mes actual como 'AAAA-MM'.
export function mesActual(ahora: Date = new Date()): string {
  // Calculamos la fecha de hoy y nos quedamos con su mes.
  return mesDeFecha(hoyTexto(ahora));
}

// Suma (o resta, si es negativo) un número de meses: ('2026-12', 1) → '2027-01'.
export function sumarMeses(mes: string, cantidad: number): string {
  // Obtenemos año y mes como números.
  const partes = partesMes(mes);
  // Date se encarga de pasar de año automáticamente (mes 13 = enero del año siguiente).
  const fecha = new Date(partes.anio, partes.mes - 1 + cantidad, 1, 12);
  // Volvemos a convertir a texto y nos quedamos con 'AAAA-MM'.
  return mesDeFecha(aFechaTexto(fecha));
}

// Devuelve cuántos días tiene un mes: '2026-02' → 28.
export function diasDelMes(mes: string): number {
  // Obtenemos año y mes como números.
  const partes = partesMes(mes);
  // El "día 0" del mes siguiente es el último día del mes que buscamos.
  return new Date(partes.anio, partes.mes, 0).getDate();
}

// Devuelve el número de día de una fecha: '2026-12-05' → 5.
export function diaDeFecha(fechaTexto: string): number {
  // Los caracteres 8 y 9 son el día; Number los convierte en número.
  return Number(fechaTexto.slice(8, 10));
}

// Construye una fecha dentro de un mes; si el día no existe (31 de febrero) usa el último.
export function fechaEnMes(mes: string, dia: number): string {
  // Limitamos el día entre 1 y el último día del mes.
  const diaValido = Math.min(Math.max(1, Math.round(dia)), diasDelMes(mes));
  // Unimos el mes y el día con un guion.
  return `${mes}-${dosCifras(diaValido)}`;
}

// Suma (o resta) días a una fecha: ('2026-12-31', 1) → '2027-01-01'.
export function sumarDias(fechaTexto: string, dias: number): string {
  // Convertimos el texto en Date para poder operar.
  const fecha = aDate(fechaTexto);
  // setDate se encarga de cambiar de mes o de año si hace falta.
  fecha.setDate(fecha.getDate() + dias);
  // Devolvemos la nueva fecha como texto.
  return aFechaTexto(fecha);
}

// Nombre bonito de un mes: '2026-12' → 'Diciembre 2026'.
export function nombreMes(mes: string): string {
  // Obtenemos año y mes como números.
  const partes = partesMes(mes);
  // Buscamos el nombre (la lista empieza en 0) y lo ponemos con mayúscula.
  return `${capitalizar(nombresMes()[partes.mes - 1])} ${partes.anio}`;
}

// Fecha legible para listas: '2026-12-01' → 'Martes, 1 de diciembre' (en inglés, 'Tuesday, 1 December').
export function fechaLegible(fechaTexto: string): string {
  // Convertimos a Date para saber qué día de la semana es.
  const fecha = aDate(fechaTexto);
  // En inglés: día de la semana, número y mes.
  if (enIngles()) return `${NOMBRES_DIA_EN[fecha.getDay()]}, ${fecha.getDate()} ${NOMBRES_MES_EN[fecha.getMonth()]}`;
  // Nombre del día de la semana.
  const diaSemana = NOMBRES_DIA_ES[fecha.getDay()];
  // Nombre del mes.
  const mes = NOMBRES_MES_ES[fecha.getMonth()];
  // Juntamos todo con la primera letra en mayúscula.
  return capitalizar(`${diaSemana}, ${fecha.getDate()} de ${mes}`);
}

// Fecha corta: '2026-12-01' → '1 dic 2026'.
export function fechaCorta(fechaTexto: string): string {
  // Convertimos a Date.
  const fecha = aDate(fechaTexto);
  // Tres primeras letras del mes ('dic', 'ene', ... o 'Dec', 'Jan', ... en inglés).
  const mesCorto = nombresMes()[fecha.getMonth()].slice(0, 3);
  // Devolvemos día, mes abreviado y año.
  return `${fecha.getDate()} ${mesCorto} ${fecha.getFullYear()}`;
}
