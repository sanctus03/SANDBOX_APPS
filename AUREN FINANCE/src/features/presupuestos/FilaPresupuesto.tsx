// =============================================================================
// PRESUPUESTOS · FILA DE UNA CATEGORÍA
// -----------------------------------------------------------------------------
// Icono y nombre de la categoría, «45 € de 60 €» y una barra de cristal que
// se vuelve naranja al llegar al 80 % y roja al pasarse. Debajo, lo que queda
// (o cuánto te has pasado). La usan la pantalla de presupuestos y Resumen.
// =============================================================================

// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { BarraProgreso } from '@/compartido/componentes/Barras';
import { GemaIcono } from '@/compartido/componentes/GemaIcono';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Tema visual.
import { crearEstilos, espacio, useTema, type Colores } from '@/compartido/tema';
// Formato de dinero (oculto en modo privado).
import { useMoneda } from '@/datos/useMoneda';
// Datos de la categoría.
import { buscarCategoria } from '@/features/movimientos/categorias';
// Seguimiento de un presupuesto.
import type { EstadoPresupuesto, SeguimientoPresupuesto } from './calculos';

// Color de cada situación.
export function colorPresupuesto(estado: EstadoPresupuesto, c: Colores): string {
  // Pasado: rojo; cerca: naranja; bien: verde.
  return estado === 'pasado' ? c.gasto : estado === 'cerca' ? c.aviso : c.ingreso;
}

// Propiedades de la fila.
interface Props {
  seguimiento: SeguimientoPresupuesto; // Presupuesto y lo gastado.
}

// Componente de la fila.
export function FilaPresupuesto({ seguimiento }: Props) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos.
  const estilos = useEstilos();
  // Formato de dinero.
  const dinero = useMoneda();
  // Datos de la categoría.
  const categoria = buscarCategoria(seguimiento.categoriaId);
  // Color según la situación.
  const color = colorPresupuesto(seguimiento.estado, colores);
  // Dibujamos la fila.
  return (
    <View style={estilos.fila}>
      {/* Icono, nombre y cifras. */}
      <View style={estilos.cabecera}>
        <GemaIcono icono={categoria.icono} color={categoria.color} tamano={30} />
        <Text style={[texto.normal, estilos.fuerte, estilos.flexible]} numberOfLines={1}>
          {categoria.nombre}
        </Text>
        <Text style={[texto.secundario, { color: colores.texto }]}>{t('{0} de {1}', dinero(seguimiento.gastado), dinero(seguimiento.limite))}</Text>
      </View>
      {/* Barra (llena del todo si te has pasado). */}
      <BarraProgreso proporcion={Math.min(1, seguimiento.proporcion)} color={color} alto={8} />
      {/* Lo que queda o lo que te has pasado. */}
      <Text style={[texto.secundario, seguimiento.estado !== 'bien' && { color }]}>
        {seguimiento.restante >= 0 ? t('Te quedan {0}', dinero(seguimiento.restante)) : t('Te has pasado {0}', dinero(-seguimiento.restante))}
      </Text>
    </View>
  );
}

// Estilos (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos(() => ({
  // Fila completa.
  fila: { gap: espacio.xs + 2 },
  // Icono, nombre y cifras.
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  // Ocupa el espacio sobrante.
  flexible: { flex: 1, minWidth: 0 },
  // Texto en negrita.
  fuerte: { fontWeight: '700' },
}));
