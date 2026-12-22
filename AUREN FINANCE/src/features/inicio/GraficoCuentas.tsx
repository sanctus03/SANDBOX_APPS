// =============================================================================
// GRÁFICO "CÓMO SE REPARTE TU DINERO"
// -----------------------------------------------------------------------------
// Gráfico de anillo: cada trozo es una cuenta, con su color y un tamaño según
// el dinero que tiene. Al lado, una leyenda con el nombre, el saldo y el
// porcentaje del total de cada cuenta. Va dentro de la tarjeta "Tus cuentas"
// (TarjetaCuentas), junto a la fila de fichas.
// =============================================================================

// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { GraficoAnillo } from '@/compartido/componentes/GraficoAnillo';
// Formato de porcentajes.
import { formatearPorcentaje } from '@/compartido/formato';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Tipo de cada trozo del reparto.
import type { PorcionCuenta } from './calculos';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Propiedades: las cuentas con su parte del total (ya ordenadas de más a menos).
interface Props {
  porciones: PorcionCuenta[]; // Cuentas y su proporción.
}

// Componente GraficoCuentas.
export function GraficoCuentas({ porciones }: Props) {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // Solo mostramos en la leyenda las cuentas que tienen dinero (las de 0 % no aportan nada).
  const conDinero = porciones.filter((porcion) => porcion.proporcion > 0);
  // Dibujamos el gráfico.
  return (
    <>
      {/* Fila con el gráfico y la leyenda (si no caben, la leyenda baja). */}
      <View style={estilos.fila}>
        {/* Gráfico de anillo: un trozo por cuenta con su color. */}
        <GraficoAnillo segmentos={conDinero.map((porcion) => ({ valor: porcion.proporcion, color: porcion.cuenta.color }))}>
          {/* En el centro: número de cuentas con dinero. */}
          <Text style={estilos.numero}>{conDinero.length}</Text>
          {/* Texto debajo del número. */}
          <Text style={texto.secundario}>{conDinero.length === 1 ? t('cuenta') : t('cuentas')}</Text>
        </GraficoAnillo>

        {/* Leyenda. */}
        <View style={estilos.leyenda}>
          {/* Una fila por cuenta con dinero. */}
          {conDinero.map((porcion) => (
            // Fila: punto de color, nombre y porcentaje.
            <View key={porcion.cuenta.id} style={estilos.filaLeyenda}>
              {/* Punto con el color de la cuenta. */}
              <View style={[estilos.punto, { backgroundColor: porcion.cuenta.color }]} />
              {/* Nombre y saldo de la cuenta (cortados con "..." si son muy largos). */}
              <View style={estilos.flexible}>
                <Text style={texto.normal} numberOfLines={1}>
                  {porcion.cuenta.nombre}
                </Text>
                <Text style={[texto.secundario, estilos.saldo]} numberOfLines={1}>
                  {dinero(porcion.cuenta.saldo)}
                </Text>
              </View>
              {/* Porcentaje del total. */}
              <Text style={estilos.porcentaje}>{formatearPorcentaje(porcion.proporcion)}</Text>
            </View>
          ))}
        </View>
      </View>
    </>
  );
}

// Estilos del componente (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Fila centrada que salta de línea si no hay sitio.
  fila: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: espacio.xl },
  // Número grande del centro del anillo.
  numero: { fontSize: 28, fontWeight: '800', color: c.texto },
  // Columna de la leyenda: ocupa el sitio que sobra, con un ancho mínimo.
  leyenda: { flex: 1, minWidth: 170, gap: espacio.m },
  // Fila de la leyenda.
  filaLeyenda: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  // Punto de color redondo.
  punto: { width: 10, height: 10, borderRadius: 3 },
  // Saldo pequeño bajo el nombre.
  saldo: { fontSize: 12 },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Porcentaje en negrita, alineado a la derecha.
  porcentaje: { fontSize: 15, fontWeight: '700', color: c.texto, minWidth: 44, textAlign: 'right' },
}));
