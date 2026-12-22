// =============================================================================
// OBJETIVOS DE AHORRO · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// Un "objetivo" es una meta de ahorro con nombre, cantidad y (si quieres) una
// fecha: «Viaje a Japón, 3.000 € en junio». La app calcula cuánto te falta,
// cuánto deberías apartar cada mes para llegar a tiempo y celebra los hitos
// (25 %, 50 %, 75 % y 100 %).
//
// El dinero de un objetivo puede salir de dos sitios:
//   - De una CUENTA (por ejemplo, tu cuenta de ahorro): lo que hay en ella
//     cuenta como ahorrado para el objetivo. Si varias metas usan la misma
//     cuenta, el saldo se reparte primero a la que vence antes.
//   - De lo que vas APARTANDO a mano con los botones «Añadir» y «Retirar».
// =============================================================================

// Tipo del nombre de un icono.
import type { NombreIcono } from '@/compartido/componentes/Icono';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Información de un objetivo de ahorro.
export interface Objetivo {
  id: string; // Identificador único e interno.
  nombre: string; // Nombre que le da el usuario: «Viaje a Japón», «Coche»...
  icono: NombreIcono; // Icono que lo representa (de la galería de abajo).
  color: string; // Color con el que se dibuja (#RRGGBB).
  meta: number; // Cantidad que se quiere reunir (siempre mayor que 0).
  fecha: string | null; // Día límite ('AAAA-MM-DD') o null si no tiene prisa.
  cuentaId: string | null; // Cuenta donde vive el dinero (su saldo cuenta como ahorrado) o null.
  ahorrado: number; // Dinero apartado a mano (solo cuenta si no tiene cuenta).
  hito: number; // Último hito ya celebrado: 0, 25, 50, 75 o 100 (%).
  creado: string; // Día en que se creó ('AAAA-MM-DD'): desempata el orden.
}

// Largo máximo del nombre de un objetivo (también se recorta así al leer una copia).
export const LARGO_NOMBRE_OBJETIVO = 60;
// Cantidad máxima de una meta (mil millones: más ya no es una meta realista, es un error al escribir).
export const META_MAXIMA = 1_000_000_000;

// Hitos que se celebran, en %.
export const HITOS = [25, 50, 75, 100] as const;

// Iconos que se pueden elegir para un objetivo (con su nombre, para los lectores de pantalla).
export const ICONOS_OBJETIVO: { icono: NombreIcono; readonly nombre: string }[] = [
  { icono: 'airplane', get nombre() { return t('Viaje'); } }, // Viajes.
  { icono: 'umbrella', get nombre() { return t('Colchón'); } }, // Fondo de emergencia.
  { icono: 'car-sport', get nombre() { return t('Coche'); } }, // Coche.
  { icono: 'home', get nombre() { return t('Casa'); } }, // Entrada de un piso.
  { icono: 'school', get nombre() { return t('Estudios'); } }, // Formación.
  { icono: 'gift', get nombre() { return t('Regalo'); } }, // Regalos.
  { icono: 'heart', get nombre() { return t('Boda'); } }, // Boda o celebración.
  { icono: 'laptop', get nombre() { return t('Tecnología'); } }, // Ordenador, móvil...
  { icono: 'bicycle', get nombre() { return t('Deporte'); } }, // Bicicleta, deporte.
  { icono: 'paw', get nombre() { return t('Mascota'); } }, // Mascotas.
  { icono: 'medkit', get nombre() { return t('Salud'); } }, // Salud.
  { icono: 'star', get nombre() { return t('Capricho'); } }, // Cualquier capricho.
];

// Colores que se pueden elegir para un objetivo.
export const COLORES_OBJETIVO = [
  '#0891B2', // Turquesa.
  '#2563EB', // Azul.
  '#7C3AED', // Morado.
  '#DB2777', // Rosa.
  '#EA580C', // Naranja.
  '#CA8A04', // Mostaza.
  '#16A34A', // Verde.
  '#0E7C66', // Verde azulado.
];
