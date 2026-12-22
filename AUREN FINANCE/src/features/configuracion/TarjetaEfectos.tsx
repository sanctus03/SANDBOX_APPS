// =============================================================================
// TARJETA "EFECTOS" (AJUSTES → APARIENCIA)
// -----------------------------------------------------------------------------
// Dos ajustes nuevos de la versión 1.6.5 para el aspecto de cristal:
//   - Movimiento: "Como el móvil" (respeta "Reducir movimiento" del iPhone o
//     Android), "Completo" (todas las animaciones) o "Reducido" (sin
//     animaciones: las pantallas aparecen al momento).
//   - Transparencia: "Cristal" (translúcido, con el fondo de luz detrás) o
//     "Sólida" (superficies opacas: más contraste y menos trabajo para el móvil).
// Se guardan en este dispositivo y no contienen datos personales.
// =============================================================================

// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Preferencias de efectos y sus tipos.
import { useEfectos, type PreferenciaMovimiento, type PreferenciaTransparencia } from '@/compartido/efectos/efectos';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Componente de la tarjeta.
export function TarjetaEfectos() {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Preferencias guardadas.
  const movimiento = useEfectos((estado) => estado.movimiento); // Movimiento.
  const transparencia = useEfectos((estado) => estado.transparencia); // Transparencia.
  // Acciones para cambiarlas.
  const cambiarMovimiento = useEfectos((estado) => estado.cambiarMovimiento); // Cambia el movimiento.
  const cambiarTransparencia = useEfectos((estado) => estado.cambiarTransparencia); // Cambia la transparencia.
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo={t('Efectos')} icono="sparkles-outline">
      {/* Bloque del movimiento. */}
      <View style={estilos.bloque}>
        {/* Nombre del ajuste. */}
        <Text style={estilos.nombre}>{t('Animaciones')}</Text>
        {/* Selector. */}
        <SelectorOpciones<PreferenciaMovimiento>
          opciones={[
            { valor: 'sistema', etiqueta: t('Como el móvil') }, // Sigue al sistema.
            { valor: 'completo', etiqueta: t('Todas') }, // Todas las animaciones.
            { valor: 'reducido', etiqueta: t('Mínimas') }, // Sin animaciones.
          ]}
          valor={movimiento}
          onCambiar={cambiarMovimiento}
        />
      </View>
      {/* Bloque de la transparencia. */}
      <View style={estilos.bloque}>
        {/* Nombre del ajuste. */}
        <Text style={estilos.nombre}>{t('Superficies')}</Text>
        {/* Selector. */}
        <SelectorOpciones<PreferenciaTransparencia>
          opciones={[
            { valor: 'cristal', etiqueta: t('Cristal') }, // Translúcidas.
            { valor: 'solida', etiqueta: t('Sólidas') }, // Opacas.
          ]}
          valor={transparencia}
          onCambiar={cambiarTransparencia}
        />
      </View>
      {/* Aclaración. */}
      <Text style={texto.secundario}>
        {t('«Mínimas» quita los movimientos al cambiar de pantalla. «Sólidas» da más contraste y gasta menos batería en móviles antiguos.')}
      </Text>
    </Tarjeta>
  );
}

// Estilos (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Cada ajuste: su nombre y su selector.
  bloque: { gap: espacio.s },
  // Nombre del ajuste.
  nombre: { fontSize: 14, fontWeight: '700', color: c.texto },
}));
