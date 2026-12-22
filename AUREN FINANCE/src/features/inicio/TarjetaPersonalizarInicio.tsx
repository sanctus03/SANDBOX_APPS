// =============================================================================
// INICIO A TU GUSTO · TARJETA DE AJUSTES
// -----------------------------------------------------------------------------
// En Ajustes → Apariencia: explica que Inicio se puede ordenar y abre la hoja
// «Personalizar Inicio» (va a Inicio y la abre allí, para ver los cambios).
// =============================================================================

// Componentes básicos de React Native.
import { Text } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Tema visual.
import { useTema } from '@/compartido/tema';
// Abrir la hoja.
import { abrirPersonalizarInicio } from './personalizar';

// Componente de la tarjeta.
export function TarjetaPersonalizarInicio() {
  // Textos del modo actual.
  const { texto } = useTema();
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo={t('Inicio a tu gusto')} icono="home-outline">
      {/* Explicación. */}
      <Text style={texto.secundario}>{t('Elige qué bloques ves en Inicio y en qué orden. También manteniendo pulsada la pestaña Inicio.')}</Text>
      {/* Abrir la hoja. */}
      <Boton titulo={t('Personalizar Inicio')} icono="options-outline" variante="secundario" onPress={abrirPersonalizarInicio} />
    </Tarjeta>
  );
}
