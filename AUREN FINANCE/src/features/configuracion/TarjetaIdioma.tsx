// =============================================================================
// TARJETA "IDIOMA" (AJUSTES → ACCESIBILIDAD)
// -----------------------------------------------------------------------------
// Elige el idioma de toda la app: español o inglés. El cambio es inmediato y
// también se aplica a las fechas (nombres de meses y días) y a la pantalla de
// bloqueo.
// =============================================================================

// Componentes básicos de React Native.
import { Text } from 'react-native';

// Componentes compartidos.
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Idiomas disponibles.
import { IDIOMAS, type Idioma } from '@/compartido/idioma/idiomas';
// Tema visual.
import { useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Componente TarjetaIdioma.
export function TarjetaIdioma() {
  // Textos del modo actual.
  const { texto } = useTema();
  // Idioma elegido.
  const idioma = useAlmacen((estado) => estado.idioma);
  // Acción para cambiarlo.
  const cambiarIdioma = useAlmacen((estado) => estado.cambiarIdioma);
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo={t('Idioma')} icono="language-outline">
      {/* Selector del idioma (cada nombre en su propio idioma). */}
      <SelectorOpciones<Idioma> opciones={IDIOMAS.map((i) => ({ valor: i.codigo, etiqueta: i.nombre }))} valor={idioma} onCambiar={cambiarIdioma} />
      {/* Aclaración. */}
      <Text style={texto.secundario}>{t('Los nombres que escribes tú (cuentas, notas, categorías propias) no se traducen.')}</Text>
    </Tarjeta>
  );
}
