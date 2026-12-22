// =============================================================================
// TARJETA "TUS CUENTAS" (INICIO)
// -----------------------------------------------------------------------------
// Un solo bloque con todo lo de las cuentas:
//   1. El gráfico de anillo "cómo se reparte tu dinero" con su leyenda.
//   2. La fila deslizable con una ficha por cuenta, ordenadas de más a menos
//      dinero. Tocar una abre la pantalla de la cuenta; la ficha "Añadir
//      cuenta" del final crea una nueva.
// =============================================================================

// Componentes básicos de React Native.
import { Platform, ScrollView, Text } from 'react-native';

// Tarjeta.
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Tipo de cada trozo del reparto.
import type { PorcionCuenta } from './calculos';
// Fichas de cuenta.
import { ANCHO_FICHA, FichaCuenta, FichaNuevaCuenta } from './FichaCuenta';
// Gráfico de anillo con el reparto.
import { GraficoCuentas } from './GraficoCuentas';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Separación entre fichas de la fila deslizable.
const SEPARACION_FICHAS = espacio.m;

// Propiedades de la tarjeta.
interface Props {
  porciones: PorcionCuenta[]; // Cuentas ordenadas de más a menos dinero, con su parte del total.
  hayDinero: boolean; // ¿Hay dinero en positivo? (si no, el gráfico no tiene nada que mostrar).
  onAbrir: (id: string) => void; // Abre la pantalla de una cuenta.
  onNueva: () => void; // Crea una cuenta nueva.
}

// Componente TarjetaCuentas.
export function TarjetaCuentas({ porciones, hayDinero, onAbrir, onNueva }: Props) {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Dibujamos la tarjeta.
  return (
    <Tarjeta
      titulo={t('Tus cuentas · {0}', porciones.length)} // Título con el número de cuentas.
      icono="wallet-outline" // Icono de cartera.
      derecha={<Text style={texto.secundario}>{porciones.length > 1 ? t('Desliza para ver más') : t('Toca para ver más')}</Text>} // Ayuda.
    >
      {/* Gráfico de anillo, solo si hay dinero que repartir. */}
      {hayDinero ? <GraficoCuentas porciones={porciones} /> : null}
      {/* Fila deslizable de fichas, de más a menos dinero (llega hasta los bordes de la tarjeta). */}
      <ScrollView
        horizontal // Se desliza de lado.
        showsHorizontalScrollIndicator={Platform.OS === 'web'} // Barra solo en web (para usarla con el ratón).
        snapToInterval={ANCHO_FICHA + SEPARACION_FICHAS} // Al soltar, encaja en la ficha más cercana.
        decelerationRate="fast" // Frena rápido para que el encaje se note.
        style={estilos.fila} // Sale hasta los bordes de la tarjeta.
        contentContainerStyle={estilos.contenidoFila} // Relleno y separación entre fichas.
      >
        {/* Una ficha por cuenta, de más a menos dinero. */}
        {porciones.map((porcion) => (
          // Ficha de la cuenta; al tocarla se abre su pantalla.
          <FichaCuenta key={porcion.cuenta.id} porcion={porcion} onPress={() => onAbrir(porcion.cuenta.id)} />
        ))}
        {/* Ficha final para añadir otra cuenta. */}
        <FichaNuevaCuenta onPress={onNueva} />
      </ScrollView>
    </Tarjeta>
  );
}

// Estilos de la tarjeta (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos(() => ({
  // Fila deslizable: se estira hasta los bordes de la tarjeta (anula su relleno).
  fila: { marginHorizontal: -espacio.l, flexGrow: 0 },
  // Contenido de la fila: mismo relleno que la tarjeta, separación entre fichas y sitio para la sombra.
  contenidoFila: { paddingHorizontal: espacio.l, paddingVertical: espacio.xs, gap: SEPARACION_FICHAS, alignItems: 'stretch' },
}));
