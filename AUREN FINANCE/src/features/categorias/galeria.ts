// =============================================================================
// GALERÍA DE ICONOS Y COLORES PARA LAS CATEGORÍAS PROPIAS
// -----------------------------------------------------------------------------
// Al crear una categoría propia se elige un icono de esta galería y un color.
// La galería solo ofrece los iconos que NO usa ya otra categoría, para que cada
// categoría se reconozca de un vistazo. Los nombres que empiezan por "mi:" son
// iconos de Material (por ejemplo "mi:18-up-rating", el +18).
// =============================================================================

// Tipo de nombre de icono (comprueba que los iconos existen).
import type { NombreIcono } from '@/compartido/componentes/Icono';
// Crear identificadores únicos.
import { crearId } from '@/compartido/utilidades';
// Tipo Categoria.
import type { Categoria } from '@/features/movimientos/categorias';

// Iconos habituales para categorías, más o menos ordenados por temas.
export const GALERIA_ICONOS: NombreIcono[] = [
  // Ocio nocturno y adultos.
  'mi:18-up-rating', 'mi:nightlife', 'mi:local-bar', 'beer', 'wine', 'mi:liquor', 'mi:casino', 'mi:smoking-rooms', 'mi:celebration',
  // Comida y bebida.
  'cafe', 'pizza', 'fast-food', 'ice-cream', 'mi:bakery-dining', 'mi:lunch-dining', 'nutrition', 'basket', 'fish',
  // Transporte.
  'bus', 'train', 'bicycle', 'boat', 'mi:local-taxi', 'mi:local-gas-station', 'mi:local-parking', 'mi:electric-car', 'mi:two-wheeler', 'mi:flight',
  // Casa y servicios.
  'bed', 'water', 'flame', 'wifi', 'phone-portrait', 'construct', 'mi:cleaning-services', 'mi:local-laundry-service', 'mi:handyman', 'leaf',
  // Salud y cuidado personal.
  'fitness', 'mi:spa', 'cut', 'mi:local-pharmacy', 'bandage', 'glasses', 'mi:self-improvement',
  // Familia y personas.
  'mi:child-care', 'mi:toys', 'people', 'heart', 'mi:family-restroom', 'mi:pets',
  // Aficiones.
  'musical-notes', 'film', 'camera', 'book', 'brush', 'football', 'basketball', 'tennisball', 'golf', 'mi:hiking', 'mi:pool', 'mi:sports-esports', 'ticket', 'dice',
  // Compras y caprichos.
  'bag-handle', 'storefront', 'diamond', 'watch', 'headset', 'desktop', 'rose', 'balloon', 'trophy',
  // Dinero y trámites.
  'card', 'wallet', 'receipt', 'document-text', 'calculator', 'mi:savings', 'mi:account-balance', 'mi:gavel', 'shield-checkmark', 'business',
  // Viajes y otros.
  'mi:hotel', 'mi:beach-access', 'mi:luggage', 'globe', 'map', 'umbrella', 'sunny', 'snow', 'rocket', 'sparkles', 'planet', 'mi:volunteer-activism',
];

// Colores que se pueden elegir para una categoría propia.
export const COLORES_CATEGORIA = [
  '#DC2626', // Rojo.
  '#E11D48', // Frambuesa.
  '#DB2777', // Rosa.
  '#C026D3', // Fucsia.
  '#9333EA', // Morado.
  '#4F46E5', // Añil.
  '#2563EB', // Azul.
  '#0891B2', // Cian.
  '#0D9488', // Verde azulado.
  '#16A34A', // Verde.
  '#65A30D', // Lima.
  '#CA8A04', // Mostaza.
  '#EA580C', // Naranja.
  '#92400E', // Marrón.
  '#475569', // Gris pizarra.
  '#111827', // Casi negro.
];

// Iconos de la galería que no usa ninguna otra categoría.
// "propia" es la categoría que se está editando: su icono sí se ofrece (es el suyo).
export function iconosLibres(categorias: Categoria[], propia?: Categoria | null): NombreIcono[] {
  // Iconos en uso por las demás categorías.
  const enUso = new Set(categorias.filter((c) => c.id !== propia?.id).map((c) => c.icono));
  // Galería sin los iconos en uso.
  return GALERIA_ICONOS.filter((icono) => !enUso.has(icono));
}

// Crea el id de una categoría propia nueva ("propia-…").
export function crearIdCategoria(): string {
  // Prefijo y un id único.
  return `propia-${crearId()}`;
}

// Limpia el nombre que escribe el usuario (sin espacios de más).
export function limpiarNombre(nombre: string): string {
  // Quitamos espacios al principio, al final y repetidos.
  return nombre.trim().replace(/\s+/g, ' ');
}

// ¿Ya hay otra categoría del mismo tipo con ese nombre? (sin distinguir mayúsculas).
export function nombreRepetido(categorias: Categoria[], nombre: string, tipo: Categoria['tipo'], propiaId?: string): boolean {
  // Nombre limpio en minúsculas.
  const buscado = limpiarNombre(nombre).toLowerCase();
  // Buscamos otra categoría del mismo tipo con el mismo nombre.
  return categorias.some((c) => c.id !== propiaId && c.tipo === tipo && c.nombre.toLowerCase() === buscado);
}
