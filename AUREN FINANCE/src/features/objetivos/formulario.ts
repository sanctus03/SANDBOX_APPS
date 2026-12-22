// =============================================================================
// OBJETIVOS DE AHORRO · REGLAS DEL FORMULARIO
// -----------------------------------------------------------------------------
// Convierte lo que se escribe en el formulario de un objetivo en un Objetivo
// listo para guardar, con los errores de cada campo. Aquí viven las reglas
// (antes estaban dentro de la pantalla y no se podían probar):
//   - El nombre sin espacios sobrantes y como mucho LARGO_NOMBRE_OBJETIVO letras.
//   - La meta: mayor que 0 y no más de META_MAXIMA.
//   - La fecha límite: a partir de hoy (o ninguna).
//   - Lo apartado a mano solo cuenta si el dinero no vive en una cuenta; si
//     vive en una cuenta, se conserva lo que tuviera (por si vuelve a mano).
//   - Al editar se conservan el id, los hitos celebrados y el día de creación.
// La pantalla (FormularioObjetivo.tsx) solo guarda lo escrito y lo dibuja.
// =============================================================================

// Convertir un importe escrito en número.
import { parsearImporte } from '@/compartido/formato';
// Traducción de los mensajes de error al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Tipo del nombre de un icono.
import type { NombreIcono } from '@/compartido/componentes/Icono';
// Límites y tipo de los objetivos.
import { LARGO_NOMBRE_OBJETIVO, META_MAXIMA, type Objetivo } from './tipos';

// Lo que hay escrito en el formulario (los importes, como texto tal cual se escriben).
export interface CamposObjetivo {
  nombre: string; // Nombre («Viaje a Japón»).
  meta: string; // Cantidad que quieres reunir.
  conFecha: boolean; // ¿Tiene fecha límite?
  fecha: string; // Fecha límite (AAAA-MM-DD; solo cuenta si conFecha).
  cuentaId: string | null; // Cuenta donde vive el dinero (null = apuntado a mano).
  ahorrado: string; // Apartado a mano (vacío = 0).
  icono: NombreIcono; // Icono elegido.
  color: string; // Color elegido.
}

// Error de cada campo (null = está bien).
export interface ErroresObjetivo {
  nombre: string | null; // Nombre vacío.
  meta: string | null; // Meta no válida.
  ahorrado: string | null; // Apartado a mano no válido.
  fecha: string | null; // Fecha anterior a hoy.
}

// Resultado de preparar el objetivo.
export interface ObjetivoPreparado {
  nombre: string; // Nombre limpio (para la vista previa).
  errores: ErroresObjetivo; // Errores de cada campo.
  objetivo: Objetivo | null; // Objetivo listo para guardar (null si hay algún error).
}

// Nombre sin espacios al principio, al final ni repetidos.
export function limpiarNombreObjetivo(nombre: string): string {
  // Espacios repetidos → uno; sin espacios en los extremos.
  return nombre.trim().replace(/\s+/g, ' ');
}

// Prepara el objetivo con lo escrito: errores y objetivo listo para guardar.
export function prepararObjetivo(
  campos: CamposObjetivo, // Lo escrito.
  existente: Objetivo | null, // Objetivo que se edita (null al crear).
  hoy: string, // Día de hoy (AAAA-MM-DD).
  nuevoId: () => string, // Crea el id de un objetivo nuevo.
): ObjetivoPreparado {
  // Nombre limpio.
  const nombre = limpiarNombreObjetivo(campos.nombre);
  // Meta escrita (null si no es un importe).
  const meta = parsearImporte(campos.meta);
  // Apartado a mano (vacío = 0; null si no es un importe).
  const ahorrado = campos.ahorrado.trim() === '' ? 0 : parsearImporte(campos.ahorrado);
  // A mano = el dinero no vive en ninguna cuenta.
  const aMano = campos.cuentaId === null;
  // Errores de cada campo.
  const errores: ErroresObjetivo = {
    nombre: nombre === '' ? t('Ponle un nombre, por ejemplo «Viaje a Japón»') : null, // Obligatorio.
    meta: meta === null || meta <= 0 || meta > META_MAXIMA ? t('Escribe una cantidad mayor que 0, por ejemplo 3000') : null, // Entre 0 y el máximo.
    ahorrado: aMano && (ahorrado === null || ahorrado < 0) ? t('Escribe una cantidad válida o déjalo vacío') : null, // Solo si es a mano.
    fecha: campos.conFecha && campos.fecha < hoy ? t('Elige una fecha a partir de hoy') : null, // Desde hoy.
  };
  // Con algún error (o sin meta), no hay objetivo que guardar.
  if (errores.nombre || errores.meta || errores.ahorrado || errores.fecha || meta === null) return { nombre, errores, objetivo: null };
  // Objetivo listo para guardar.
  const objetivo: Objetivo = {
    id: existente?.id ?? nuevoId(), // Id existente o uno nuevo.
    nombre: nombre.slice(0, LARGO_NOMBRE_OBJETIVO), // Nombre (recortado).
    icono: campos.icono, // Icono.
    color: campos.color, // Color.
    meta, // Cantidad.
    fecha: campos.conFecha ? campos.fecha : null, // Fecha límite (o ninguna).
    cuentaId: campos.cuentaId, // Cuenta (o a mano).
    ahorrado: aMano ? (ahorrado ?? 0) : (existente?.ahorrado ?? 0), // A mano: lo escrito; en una cuenta: lo que tuviera.
    hito: existente?.hito ?? 0, // Hitos ya celebrados.
    creado: existente?.creado ?? hoy, // Día de creación.
  };
  // Nombre, errores y objetivo.
  return { nombre, errores, objetivo };
}
