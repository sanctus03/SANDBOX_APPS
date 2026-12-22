// =============================================================================
// GANCHO useNuevaCategoria
// -----------------------------------------------------------------------------
// Lo usan los formularios de gasto/ingreso y de ingreso/gasto fijo para su
// botón "Nueva categoría". Devuelve una función que abre el formulario de
// categoría y, cuando el usuario la crea y vuelve, la deja elegida sola.
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// useEffect reacciona a la categoría nueva; useRef recuerda las que había antes.
import { useEffect, useRef } from 'react';

// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Tipo de movimiento.
import type { TipoMovimiento } from '@/features/movimientos/tipos';

// Gancho: recibe el tipo (gasto o ingreso) y qué hacer con el id de la categoría creada.
export function useNuevaCategoria(tipo: TipoMovimiento, onCreada: (id: string) => void): () => void {
  // Categorías propias (al suscribirnos, el formulario se vuelve a dibujar con la nueva).
  const propias = useAlmacen((estado) => estado.categoriasPropias);
  // Ids de las categorías que había al pulsar "Nueva categoría" (null = no se está creando ninguna).
  const antes = useRef<Set<string> | null>(null);

  // Cuando cambian las categorías, buscamos la recién creada del tipo pedido.
  useEffect(() => {
    // Si no se pulsó "Nueva categoría", no hay nada que hacer.
    if (!antes.current) return;
    // Ids que ya había.
    const previas = antes.current;
    // Categoría nueva del mismo tipo.
    const nueva = propias.find((c) => c.tipo === tipo && !previas.has(c.id));
    // Si existe, la elegimos y dejamos de esperar.
    if (nueva) {
      // Ya no esperamos.
      antes.current = null;
      // La elegimos en el formulario.
      onCreada(nueva.id);
    }
  }, [propias, tipo, onCreada]);

  // Función que abre el formulario de categoría nueva.
  return () => {
    // Recordamos las categorías que hay ahora.
    antes.current = new Set(propias.map((c) => c.id));
    // Abrimos el formulario con el tipo ya elegido.
    router.push({ pathname: '/categoria/[id]', params: { id: 'nueva', tipo } });
  };
}
