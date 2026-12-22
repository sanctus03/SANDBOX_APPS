// =============================================================================
// TARJETAS SECUNDARIAS DEL RESUMEN
// -----------------------------------------------------------------------------
//   - TarjetaReparto: objetivos de cada sección del reparto en el periodo
//                     elegido (un mes o varios) y si lo que sobra los cubre.
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { BarraSegmentada } from '@/compartido/componentes/Barras';
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { FilaDato } from '@/compartido/componentes/Listas';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Formato de porcentajes.
import { porcentajeATexto } from '@/compartido/formato';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Formato de dinero.
import { useMoneda } from '@/datos/useMoneda';
// Color de cada sección del reparto.
import { colorSeccion } from '@/features/reparto/aspecto';
// Tipos.
import { nombreSeccion, type Reparto } from '@/features/reparto/tipos';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// -----------------------------------------------------------------------------
// TarjetaReparto
// -----------------------------------------------------------------------------
// Datos del periodo que necesita la tarjeta (los da el resumen de un mes o el del periodo).
interface PropsReparto {
  reparto: Reparto; // Secciones del reparto con sus porcentajes.
  objetivosPorSeccion: { id: string; importe: number }[]; // Dinero de cada sección en el periodo.
  objetivo: number; // Objetivo de ahorro + inversión en el periodo.
  sobrante: number; // Lo que sobra en el periodo (negativo si falta).
  frase: string; // El periodo dentro de una frase ("este mes", "de octubre a diciembre").
}

// Componente TarjetaReparto.
export function TarjetaReparto({ reparto, objetivosPorSeccion, objetivo, sobrante, frase }: PropsReparto) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Función para mostrar importes.
  const dinero = useMoneda();
  // ¿Lo que sobra en el periodo cubre el objetivo?
  const cubre = sobrante >= objetivo;
  // Dibujamos la tarjeta.
  return (
    <Tarjeta
      titulo={t('Tu reparto')}
      icono="options-outline"
      // Enlace para cambiar los porcentajes en Configuración.
      derecha={<Boton titulo={t('Cambiar')} variante="texto" compacto onPress={() => router.navigate('/configuracion')} />}
    >
      {/* Barra con todas las secciones. */}
      <BarraSegmentada segmentos={reparto.map((s) => ({ valor: s.porcentaje, color: colorSeccion(s, colores) }))} />
      {/* Una fila por sección con su objetivo en dinero. */}
      {reparto.map((s) => (
        <FilaDato
          key={s.id} // Clave única.
          punto={colorSeccion(s, colores)} // Puntito de color.
          etiqueta={`${nombreSeccion(s)} · ${porcentajeATexto(s.porcentaje)}`} // Nombre y porcentaje.
          valor={dinero(objetivosPorSeccion.find((o) => o.id === s.id)?.importe ?? 0)} // Dinero.
        />
      ))}
      {/* Mensaje sobre si se cumple el objetivo de ahorro + inversión. */}
      {objetivo > 0 ? (
        <View style={estilos.mensaje}>
          {/* Icono verde (cumple) o naranja (no cumple). */}
          <Icono
            nombre={cubre ? 'checkmark-circle-outline' : 'alert-circle-outline'}
            color={cubre ? colores.ingreso : colores.aviso}
            tamano={18}
          />
          {/* Texto del mensaje. */}
          <Text style={[texto.normal, estilos.flexible]}>
            {cubre
              ? t('Lo que te sobra {0} cubre tu objetivo de ahorro e inversión ({1}). Recuerda moverlo a tus cuentas de ahorro e inversión.', frase, dinero(objetivo))
              : t('Para cumplir tu objetivo de ahorro e inversión {0} ({1}) te faltan {2}.', frase, dinero(objetivo), dinero(objetivo - Math.max(0, sobrante)))}
          </Text>
        </View>
      ) : null}
    </Tarjeta>
  );
}

// Estilos de las tarjetas (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos(() => ({
  // Fila de mensaje con icono.
  mensaje: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
}));
