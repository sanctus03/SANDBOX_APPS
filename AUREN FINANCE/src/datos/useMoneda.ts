// =============================================================================
// HOOK useMoneda
// -----------------------------------------------------------------------------
// Devuelve una función para mostrar importes con la moneda que el usuario ha
// elegido en Ajustes. Uso en una pantalla:
//     const dinero = useMoneda();
//     <Text>{dinero(1234.5)}</Text>   → "1234,50 €"
// Con el modo privado encendido (1.7), devuelve «•••• €» en lugar de la cifra.
// useMonedaCompacta hace lo mismo con el formato corto de los ejes de los
// gráficos ("10,5 mil €").
// =============================================================================

// useCallback guarda la función para no recrearla en cada dibujado.
import { useCallback } from 'react';

// Funciones que dan formato a un importe según una moneda.
import { formatearCompacto, formatearMoneda } from '@/compartido/formato';
// Cifra oculta del modo privado.
import { ocultarImporte } from '@/features/privacidad/privacidad';
// Almacén de datos, donde están la moneda elegida y el modo privado.
import { useAlmacen } from './almacen';

// Hook que devuelve la función de formato.
export function useMoneda(): (importe: number) => string {
  // Leemos la moneda elegida.
  const moneda = useAlmacen((estado) => estado.moneda);
  // ¿Está encendido el modo privado?
  const privado = useAlmacen((estado) => estado.modoPrivado);
  // Función que formatea con esa moneda, u oculta la cifra (se renueva solo si cambia algo).
  return useCallback((importe: number) => (privado ? ocultarImporte(moneda) : formatearMoneda(importe, moneda)), [moneda, privado]);
}

// Hook con el formato corto para los ejes de los gráficos.
export function useMonedaCompacta(): (importe: number) => string {
  // Leemos la moneda elegida.
  const moneda = useAlmacen((estado) => estado.moneda);
  // ¿Está encendido el modo privado?
  const privado = useAlmacen((estado) => estado.modoPrivado);
  // Función que formatea en corto, u oculta la cifra.
  return useCallback((importe: number) => (privado ? ocultarImporte(moneda) : formatearCompacto(importe, moneda)), [moneda, privado]);
}
