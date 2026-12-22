// =============================================================================
// REPARTO DE INGRESOS · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// El "reparto" decide qué parte de lo que ganas va a cada destino. Está formado
// por SECCIONES. Siempre hay tres secciones básicas:
//   - Gasto:     dinero para vivir (incluye los gastos fijos y el día a día).
//   - Ahorro:    dinero que guardas (colchón, fondo de emergencia...).
//   - Inversión: dinero que inviertes (fondos, acciones, plan de pensiones...).
// Además, el usuario puede añadir sus propias secciones (por ejemplo "Viajes" o
// "Caprichos"). Cada sección pertenece a uno de los tres GRUPOS (gasto, ahorro
// o inversión), y así la app sabe sumar cuánto va a cada cosa.
// Los porcentajes de todas las secciones deben sumar 100.
// =============================================================================

// Tipo del nombre de un icono.
import type { NombreIcono } from '@/compartido/componentes/Icono';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Los tres grupos a los que puede pertenecer una sección.
export type GrupoReparto = 'gasto' | 'ahorro' | 'inversion';

// Una sección del reparto.
export interface SeccionReparto {
  id: string; // Identificador. Las básicas son 'gasto', 'ahorro' e 'inversion'.
  nombre: string; // Nombre que ve el usuario, por ejemplo "Viajes".
  grupo: GrupoReparto; // Grupo al que pertenece (decide cómo cuenta en la capacidad).
  porcentaje: number; // Parte de la base que se lleva (de 0 a 100, puede tener decimales).
  color: string; // Color con el que se dibuja.
  personalizada: boolean; // true si la creó el usuario (se puede renombrar y borrar).
}

// El reparto completo es la lista de secciones, en el orden en que se muestran.
export type Reparto = SeccionReparto[];

// Sobre qué cantidad se aplican los porcentajes:
//   - 'ingresos': sobre todo lo que ganas. Los gastos fijos salen de la parte de gasto.
//   - 'tras-fijos': sobre lo que te queda después de pagar los gastos fijos.
export type BaseReparto = 'ingresos' | 'tras-fijos';

// Información de cada grupo para mostrarlo en pantalla.
export const GRUPOS_REPARTO: { valor: GrupoReparto; etiqueta: string; descripcion: string; icono: NombreIcono }[] = [
  { valor: 'gasto', get etiqueta() { return t('Gasto'); }, get descripcion() { return t('Para vivir: gastos fijos y día a día'); }, icono: 'cart' }, // Gasto.
  { valor: 'ahorro', get etiqueta() { return t('Ahorro'); }, get descripcion() { return t('Colchón y fondo de emergencia'); }, icono: 'wallet' }, // Ahorro.
  { valor: 'inversion', get etiqueta() { return t('Inversión'); }, get descripcion() { return t('Fondos, acciones, plan de pensiones...'); }, icono: 'trending-up' }, // Inversión.
];

// Busca la información de un grupo.
export function infoGrupo(grupo: GrupoReparto) {
  // Devolvemos el grupo que coincide (o el de gasto si no existe).
  return GRUPOS_REPARTO.find((g) => g.valor === grupo) ?? GRUPOS_REPARTO[0];
}

// Colores fijos de las tres secciones básicas (en pantalla se ajustan al modo claro u oscuro).
export const COLORES_BASICOS: Record<GrupoReparto, string> = {
  gasto: '#F59E0B', // Ámbar.
  ahorro: '#2563EB', // Azul.
  inversion: '#7C3AED', // Morado.
};

// Colores que se van asignando a las secciones nuevas que crea el usuario.
export const COLORES_SECCION = [
  '#0891B2', // Turquesa.
  '#DB2777', // Rosa.
  '#EA580C', // Naranja.
  '#16A34A', // Verde.
  '#4F46E5', // Añil.
  '#CA8A04', // Mostaza.
  '#E11D48', // Carmín.
  '#0D9488', // Verde azulado.
];

// Crea las tres secciones básicas con los porcentajes indicados.
export function seccionesBasicas(gasto: number, ahorro: number, inversion: number): Reparto {
  // Devolvemos la lista con las tres secciones.
  return [
    { id: 'gasto', nombre: 'Gasto', grupo: 'gasto', porcentaje: gasto, color: COLORES_BASICOS.gasto, personalizada: false }, // Gasto.
    { id: 'ahorro', nombre: 'Ahorro', grupo: 'ahorro', porcentaje: ahorro, color: COLORES_BASICOS.ahorro, personalizada: false }, // Ahorro.
    { id: 'inversion', nombre: 'Inversión', grupo: 'inversion', porcentaje: inversion, color: COLORES_BASICOS.inversion, personalizada: false }, // Inversión.
  ];
}

// Reparto con el que empieza la app la primera vez: 70 % gasto, 20 % ahorro, 10 % inversión.
export const REPARTO_INICIAL: Reparto = seccionesBasicas(70, 20, 10);

// Una plantilla rápida: reparte el 100 % entre las tres secciones básicas.
export interface PlantillaReparto {
  nombre: string; // Nombre de la plantilla.
  descripcion: string; // Resumen para el usuario.
  icono: NombreIcono; // Icono que la representa.
  gasto: number; // Porcentaje de gasto.
  ahorro: number; // Porcentaje de ahorro.
  inversion: number; // Porcentaje de inversión.
}

// Plantillas rápidas que el usuario puede aplicar con un toque.
export const PLANTILLAS_REPARTO: PlantillaReparto[] = [
  { get nombre() { return t('Equilibrado'); }, get descripcion() { return t('70 % gasto · 20 % ahorro · 10 % inversión'); }, icono: 'scale-outline', gasto: 70, ahorro: 20, inversion: 10 }, // Equilibrado.
  { get nombre() { return t('Ahorrador'); }, get descripcion() { return t('60 % gasto · 30 % ahorro · 10 % inversión'); }, icono: 'shield-checkmark-outline', gasto: 60, ahorro: 30, inversion: 10 }, // Ahorrador.
  { get nombre() { return t('Inversor'); }, get descripcion() { return t('60 % gasto · 10 % ahorro · 30 % inversión'); }, icono: 'rocket-outline', gasto: 60, ahorro: 10, inversion: 30 }, // Inversor.
  { get nombre() { return t('Regla 50/30/20'); }, get descripcion() { return t('50 % necesidades + 30 % caprichos = 80 % gasto · 20 % ahorro'); }, icono: 'pie-chart-outline', gasto: 80, ahorro: 20, inversion: 0 }, // 50/30/20.
];

// Nombre que se ve de una sección. Las tres básicas (Gasto, Ahorro, Inversión) se
// guardan siempre en español y se traducen al mostrarlas; las personalizadas se
// ven tal como las escribiste.
export function nombreSeccion(seccion: { nombre: string; personalizada: boolean }): string {
  // Básica: traducida. Personalizada: tal cual.
  return seccion.personalizada ? seccion.nombre : t(seccion.nombre);
}
