// =============================================================================
// BOTÓN "+" (APUNTAR)
// -----------------------------------------------------------------------------
// Botón flotante de gel que abre el menú "¿Qué quieres apuntar?". Está en las
// pestañas Movimientos y Plan, justo encima de la barra de pestañas.
// =============================================================================

// useState guarda si el menú está abierto.
import { useState } from 'react';

// Botón flotante.
import { BotonFlotante } from '@/compartido/componentes/Listas';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Menú de opciones.
import { MenuApuntar } from './MenuApuntar';

// Componente del botón con su menú.
export function BotonApuntar() {
  // ¿Está abierto el menú?
  const [abierto, setAbierto] = useState(false);
  // Botón y menú.
  return (
    <>
      {/* Botón "+". */}
      <BotonFlotante etiqueta={t('Apuntar')} onPress={() => setAbierto(true)} />
      {/* Menú (se ve solo cuando está abierto). */}
      <MenuApuntar visible={abierto} onCerrar={() => setAbierto(false)} />
    </>
  );
}
