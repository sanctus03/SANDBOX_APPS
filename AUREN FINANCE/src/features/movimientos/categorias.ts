// =============================================================================
// CATEGORÍAS DE GASTOS E INGRESOS
// -----------------------------------------------------------------------------
// Lista de categorías para clasificar el dinero. Cada una tiene un icono y un
// color para que las listas y los resúmenes se entiendan de un vistazo.
//   - CATEGORIAS: las que trae la app (no se pueden borrar).
//   - Categorías propias: las que crea el usuario (por ejemplo, "Fiestas" con el
//     icono +18). Se guardan en el almacén y el almacén las "registra" aquí con
//     registrarCategoriasPropias, así todas las pantallas las encuentran igual.
// =============================================================================

// Importamos el tipo de nombre de icono para comprobar que los iconos existen.
import type { NombreIcono } from '@/compartido/componentes/Icono';
// Importamos el tipo de movimiento (gasto o ingreso).
import type { TipoMovimiento } from './tipos';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Información de una categoría.
export interface Categoria {
  id: string; // Identificador interno (no cambia nunca). Las propias empiezan por "propia-".
  nombre: string; // Nombre que ve el usuario.
  icono: NombreIcono; // Icono que la representa.
  color: string; // Color del icono.
  tipo: TipoMovimiento; // Si es una categoría de gastos o de ingresos.
  propia?: boolean; // true si la creó el usuario (se puede cambiar y borrar).
}

// Todas las categorías disponibles. Cada línea es una categoría con sus datos en
// este orden: id interno, nombre visible, icono, color del icono y tipo.
// Para añadir una categoría nueva basta con copiar una línea y cambiar sus datos.
export const CATEGORIAS: Categoria[] = [
  // ----- Categorías de GASTO -----
  { id: 'supermercado', get nombre() { return t('Supermercado'); }, icono: 'cart', color: '#16A34A', tipo: 'gasto' },
  { id: 'restaurantes', get nombre() { return t('Restaurantes'); }, icono: 'restaurant', color: '#EA580C', tipo: 'gasto' },
  { id: 'transporte', get nombre() { return t('Transporte'); }, icono: 'car', color: '#2563EB', tipo: 'gasto' },
  { id: 'vivienda', get nombre() { return t('Vivienda'); }, icono: 'home', color: '#7C3AED', tipo: 'gasto' },
  { id: 'suministros', get nombre() { return t('Luz, agua e internet'); }, icono: 'flash', color: '#CA8A04', tipo: 'gasto' },
  { id: 'ocio', get nombre() { return t('Ocio'); }, icono: 'game-controller', color: '#DB2777', tipo: 'gasto' },
  { id: 'salud', get nombre() { return t('Salud'); }, icono: 'medkit', color: '#DC2626', tipo: 'gasto' },
  { id: 'ropa', get nombre() { return t('Ropa'); }, icono: 'shirt', color: '#0891B2', tipo: 'gasto' },
  { id: 'educacion', get nombre() { return t('Educación'); }, icono: 'school', color: '#4F46E5', tipo: 'gasto' },
  { id: 'suscripciones', get nombre() { return t('Suscripciones'); }, icono: 'tv', color: '#9333EA', tipo: 'gasto' },
  { id: 'viajes', get nombre() { return t('Viajes'); }, icono: 'airplane', color: '#0D9488', tipo: 'gasto' },
  { id: 'regalos', get nombre() { return t('Regalos'); }, icono: 'gift', color: '#E11D48', tipo: 'gasto' },
  { id: 'mascotas', get nombre() { return t('Mascotas'); }, icono: 'paw', color: '#92400E', tipo: 'gasto' },
  { id: 'deporte', get nombre() { return t('Deporte'); }, icono: 'barbell', color: '#059669', tipo: 'gasto' },
  { id: 'otros-gastos', get nombre() { return t('Otros gastos'); }, icono: 'pricetag', color: '#6B7280', tipo: 'gasto' },
  // ----- Categorías de INGRESO -----
  { id: 'nomina', get nombre() { return t('Nómina'); }, icono: 'briefcase', color: '#15803D', tipo: 'ingreso' },
  { id: 'paga-extra', get nombre() { return t('Paga extra'); }, icono: 'star', color: '#CA8A04', tipo: 'ingreso' },
  { id: 'autonomo', get nombre() { return t('Trabajo por cuenta propia'); }, icono: 'laptop', color: '#2563EB', tipo: 'ingreso' },
  { id: 'alquiler-cobrado', get nombre() { return t('Alquiler cobrado'); }, icono: 'key', color: '#7C3AED', tipo: 'ingreso' },
  { id: 'rendimientos', get nombre() { return t('Intereses y dividendos'); }, icono: 'trending-up', color: '#0891B2', tipo: 'ingreso' },
  { id: 'ventas', get nombre() { return t('Ventas'); }, icono: 'pricetags', color: '#EA580C', tipo: 'ingreso' },
  { id: 'otros-ingresos', get nombre() { return t('Otros ingresos'); }, icono: 'cash', color: '#6B7280', tipo: 'ingreso' },
];

// Categorías creadas por el usuario (las pone el almacén al arrancar y cada vez que cambian).
let categoriasPropias: Categoria[] = [];

// Guarda la lista de categorías propias del usuario (la llama el almacén).
export function registrarCategoriasPropias(lista: Categoria[]) {
  // Sustituimos la lista anterior por la nueva.
  categoriasPropias = lista;
}

// Todas las categorías: las de la app y, detrás, las propias del usuario.
export function todasLasCategorias(): Categoria[] {
  // Unimos las dos listas.
  return [...CATEGORIAS, ...categoriasPropias];
}

// Devuelve solo las categorías de un tipo (las de gasto o las de ingreso), incluidas las propias.
export function categoriasDeTipo(tipo: TipoMovimiento): Categoria[] {
  // filter se queda con los elementos que cumplen la condición.
  return todasLasCategorias().filter((categoria) => categoria.tipo === tipo);
}

// Categoría por defecto para cada tipo (la que se elige si el usuario no elige otra).
export function categoriaPorDefecto(tipo: TipoMovimiento): string {
  // Para gastos proponemos "Supermercado" y para ingresos "Nómina".
  return tipo === 'gasto' ? 'supermercado' : 'nomina';
}

// Busca una categoría por su id. Si no la encuentra, devuelve "Otros" del mismo estilo.
export function buscarCategoria(id: string): Categoria {
  // Buscamos la categoría exacta (de la app o propia).
  const encontrada = todasLasCategorias().find((categoria) => categoria.id === id);
  // Si existe, la devolvemos.
  if (encontrada) return encontrada;
  // Si no existe (por ejemplo, datos antiguos), devolvemos "Otros gastos".
  return CATEGORIAS.find((categoria) => categoria.id === 'otros-gastos')!;
}
