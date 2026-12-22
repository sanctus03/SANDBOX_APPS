// =============================================================================
// WIDGET DE MERCADOS (VERSIÓN APP NATIVA)
// -----------------------------------------------------------------------------
// En la app nativa (iOS/Android) no hay marcos web, así que se ofrece abrir la
// página de mercados de TradingView en el navegador. La versión web está en
// WidgetMercados.web.tsx.
// =============================================================================

// Abrir direcciones en el navegador.
import { Linking, Text } from 'react-native';

// Botón compartido.
import { Boton } from '@/compartido/componentes/Boton';
// Tema visual.
import { useTema } from '@/compartido/tema';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Página de mercados.
import { PAGINA_MERCADOS } from './mercados';

// Componente WidgetMercados.
export function WidgetMercados() {
  // Estilos de texto.
  const { texto } = useTema();
  // Explicación y botón.
  return (
    <>
      {/* Explicación. */}
      <Text style={texto.secundario}>{t('Los mercados en directo se ven en la web app. Desde aquí puedes abrirlos en el navegador.')}</Text>
      {/* Abrir en el navegador. */}
      <Boton titulo={t('Abrir en TradingView')} icono="open-outline" variante="secundario" onPress={() => Linking.openURL(PAGINA_MERCADOS)} />
    </>
  );
}
