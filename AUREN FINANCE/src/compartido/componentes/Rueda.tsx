// =============================================================================
// RUEDA (ESTILO IPHONE)
// -----------------------------------------------------------------------------
// Una columna que se desliza arriba y abajo, como las ruedas del iPhone para
// elegir una fecha: la opción que queda en la franja del centro es la elegida.
// Las opciones se apagan y se inclinan hacia los bordes para que parezca una
// rueda que gira. También se puede tocar una opción para llevarla al centro.
//
// Funciona igual en iOS, Android y web:
//   - En el móvil, "snapToInterval" hace que la rueda se pare siempre en una opción.
//   - En la web, el navegador hace lo mismo con "scroll-snap" (encaje del scroll).
//
// La franja del centro no la dibuja la rueda: la dibuja quien junta varias
// ruedas (por ejemplo RuedaFecha), para que sea una sola franja continua.
// =============================================================================

// useEffect reacciona a cambios; useRef guarda valores sin redibujar; useState guarda la posición.
import { useEffect, useRef, useState } from 'react';
// Componentes y tipos de React Native.
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

// Tema visual.
import { crearEstilos } from '../tema';

// Alto de cada opción, en píxeles.
export const ALTO_OPCION = 40;
// Opciones que se ven a la vez (la del centro y dos por encima y por debajo).
export const OPCIONES_VISIBLES = 5;
// Hueco arriba y abajo para que la primera y la última opción puedan quedar en el centro.
export const HUECO_RUEDA = ALTO_OPCION * Math.floor(OPCIONES_VISIBLES / 2);
// Tiempo sin movimiento (ms) para dar por terminada la vuelta de la rueda.
const ESPERA_FIN = 120;

// En la web, la zona con scroll "encaja" cada opción en el centro (estilo que solo existe en la web).
const ENCAJE_WEB = Platform.OS === 'web' ? ({ scrollSnapType: 'y mandatory' } as object) : null;
// En la web, cada opción se encaja por su centro.
const ENCAJE_OPCION_WEB = Platform.OS === 'web' ? ({ scrollSnapAlign: 'center' } as object) : null;

// Propiedades de la rueda.
interface Props {
  opciones: string[]; // Textos de las opciones, en orden.
  indice: number; // Posición de la opción elegida (0 = la primera).
  onCambiar: (indice: number) => void; // Se ejecuta cuando la rueda se para en otra opción.
  etiqueta: string; // Nombre de la rueda para lectores de pantalla ("Día", "Mes"...).
  flex?: number; // Parte del ancho que ocupa (por defecto 1).
  alinear?: 'left' | 'center' | 'right'; // Alineación del texto.
}

// Componente Rueda.
export function Rueda({ opciones, indice, onCambiar, etiqueta, flex = 1, alinear = 'center' }: Props) {
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Referencia a la zona con scroll, para moverla desde el código.
  const zona = useRef<ScrollViewInstance>(null);
  // Desplazamiento actual (en píxeles) para dibujar el efecto de rueda.
  const [desplazamiento, setDesplazamiento] = useState(indice * ALTO_OPCION);
  // El mismo desplazamiento, sin esperar a redibujar (para los cálculos).
  const desplazamientoActual = useRef(indice * ALTO_OPCION);
  // Temporizador que detecta cuándo se ha parado la rueda.
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  // ¿Ya se colocó la rueda en su opción inicial?
  const colocada = useRef(false);
  // Índice y función más recientes (el temporizador los lee después de redibujar).
  const ultimo = useRef({ indice, onCambiar });
  // Los actualizamos después de cada dibujo.
  useEffect(() => {
    // Guardamos los valores actuales.
    ultimo.current = { indice, onCambiar };
  });

  // Mantiene un índice dentro de las opciones que existen.
  function limitar(posicion: number): number {
    // Entre 0 y la última opción.
    return Math.max(0, Math.min(opciones.length - 1, posicion));
  }

  // Gira la rueda hasta una opción (con animación o de golpe).
  function irA(posicion: number, animado: boolean) {
    // Desplazamos la zona hasta esa opción.
    zona.current?.scrollTo({ x: 0, y: limitar(posicion) * ALTO_OPCION, animated: animado });
  }

  // Si la opción elegida cambia desde fuera (por ejemplo, el día 31 en un mes de 30), giramos la rueda.
  useEffect(() => {
    // Opción que se ve ahora en el centro.
    const enElCentro = Math.round(desplazamientoActual.current / ALTO_OPCION);
    // Si no es la elegida y la rueda ya está colocada, la llevamos a la elegida.
    if (colocada.current && enElCentro !== indice) irA(indice, true);
    // Solo cuando cambian el índice o el número de opciones.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice, opciones.length]);

  // Al desmontar la rueda, cancelamos el temporizador pendiente.
  useEffect(() => () => {
    // Cancelamos si había uno.
    if (temporizador.current) clearTimeout(temporizador.current);
  }, []);

  // La primera vez que se mide la rueda, la colocamos en la opción elegida (sin animación).
  function alMedir(_evento: LayoutChangeEvent) {
    // Solo la primera vez.
    if (colocada.current) return;
    // Marcamos que ya está colocada.
    colocada.current = true;
    // Vamos a la opción elegida de golpe.
    irA(indice, false);
  }

  // Se ejecuta mientras la rueda gira.
  function alGirar(evento: NativeSyntheticEvent<NativeScrollEvent>) {
    // Desplazamiento actual.
    const y = evento.nativeEvent.contentOffset.y;
    // Lo guardamos para los cálculos...
    desplazamientoActual.current = y;
    // ...y para redibujar el efecto de rueda.
    setDesplazamiento(y);
    // Reiniciamos el temporizador de "se ha parado".
    if (temporizador.current) clearTimeout(temporizador.current);
    // Si no se mueve durante un momento, damos por elegida la opción del centro.
    temporizador.current = setTimeout(() => {
      // Opción que ha quedado en el centro.
      const elegida = limitar(Math.round(desplazamientoActual.current / ALTO_OPCION));
      // Si es distinta de la que había, avisamos.
      if (elegida !== ultimo.current.indice) ultimo.current.onCambiar(elegida);
    }, ESPERA_FIN);
  }

  // Dibujamos la rueda.
  return (
    <View
      style={[estilos.contenedor, { flex }]} // Ancho según "flex".
      accessible // Los lectores de pantalla la tratan como un solo control.
      accessibilityRole="adjustable" // Control que se ajusta deslizando arriba o abajo.
      accessibilityLabel={etiqueta} // Nombre de la rueda.
      accessibilityValue={{ text: opciones[indice] }} // Opción elegida.
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} // Subir y bajar.
      onAccessibilityAction={(evento) => onCambiar(limitar(indice + (evento.nativeEvent.actionName === 'increment' ? 1 : -1)))} // Cambia una opción.
    >
      {/* Zona con scroll que se para siempre en una opción. */}
      <ScrollView
        ref={zona} // Referencia para moverla.
        style={[estilos.zona, ENCAJE_WEB]} // Alto de 5 opciones y encaje en la web.
        contentContainerStyle={estilos.contenido} // Huecos arriba y abajo.
        showsVerticalScrollIndicator={false} // Sin barra de scroll.
        snapToInterval={ALTO_OPCION} // En el móvil, se para en cada opción.
        decelerationRate="fast" // Frena rápido, como la rueda del iPhone.
        contentOffset={{ x: 0, y: indice * ALTO_OPCION }} // Posición inicial (en el móvil).
        onLayout={alMedir} // Posición inicial (en la web).
        onScroll={alGirar} // Mientras gira.
        scrollEventThrottle={16} // Avisos de giro frecuentes para que el efecto sea suave.
      >
        {opciones.map((texto, posicion) => {
          // Distancia (en opciones) de esta opción al centro: 0 = en el centro.
          const distancia = (posicion * ALTO_OPCION - desplazamiento) / ALTO_OPCION;
          // Distancia sin signo y con tope (más allá de 3 ya no cambia).
          const lejania = Math.min(Math.abs(distancia), 3);
          // ¿Es la opción del centro?
          const centrada = lejania < 0.5;
          // Opción pulsable.
          return (
            <Pressable
              key={`${posicion}-${texto}`} // Clave única.
              onPress={() => irA(posicion, true)} // Al tocarla, gira hasta ella.
              accessibilityElementsHidden // Los lectores usan el control completo, no cada opción.
              importantForAccessibility="no-hide-descendants" // Lo mismo en Android.
              style={[
                estilos.opcion, // Alto fijo.
                ENCAJE_OPCION_WEB, // Encaje por el centro en la web.
                {
                  opacity: 1 - lejania * 0.27, // Más apagada cuanto más lejos del centro.
                  transform: [{ perspective: 600 }, { rotateX: `${Math.max(-70, Math.min(70, distancia * 22))}deg` }], // Inclinada como en una rueda.
                },
              ]}
            >
              {/* Texto de la opción (más marcado en el centro). */}
              <Text style={[estilos.texto, centrada && estilos.textoCentrado, { textAlign: alinear }]} numberOfLines={1}>
                {texto}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

// Estilos de la rueda (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Contenedor de la rueda.
  contenedor: { overflow: 'hidden' },
  // Zona visible: el alto de 5 opciones.
  zona: { height: ALTO_OPCION * OPCIONES_VISIBLES },
  // Huecos arriba y abajo para poder centrar la primera y la última opción.
  contenido: { paddingVertical: HUECO_RUEDA },
  // Cada opción: alto fijo y texto centrado en vertical.
  opcion: { height: ALTO_OPCION, justifyContent: 'center', paddingHorizontal: 6 },
  // Texto de las opciones.
  texto: { fontSize: 20, color: c.texto },
  // Texto de la opción del centro, algo más marcado.
  textoCentrado: { fontWeight: '600' },
}));
