// =============================================================================
// OBJETIVOS DE AHORRO · FILA DE UN OBJETIVO
// -----------------------------------------------------------------------------
// Icono, nombre, porcentaje y una barra de progreso de cristal con el color
// del objetivo. Debajo, cuánto llevas de cuánto y qué toca: «Aparta 150 € al
// mes», «Faltan 600 €», «¡Conseguido!» o «La fecha ya pasó».
// La usan la pantalla de objetivos y el bloque de Inicio (en corto).
// =============================================================================

// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { BarraProgreso } from '@/compartido/componentes/Barras';
import { GemaIcono } from '@/compartido/componentes/GemaIcono';
// Fecha corta (1 jun 2027).
import { fechaCorta } from '@/compartido/fechas';
// Porcentajes.
import { formatearPorcentaje } from '@/compartido/formato';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Formato de dinero (oculto en modo privado).
import { useMoneda } from '@/datos/useMoneda';
// Progreso de un objetivo.
import type { ProgresoObjetivo } from './calculos';

// Propiedades de la fila.
interface Props {
  progreso: ProgresoObjetivo; // Objetivo y su progreso.
  nombreCuenta?: string; // Nombre de la cuenta donde vive el dinero (si tiene).
  corta?: boolean; // true = versión corta (Inicio): sin fecha ni cuenta.
}

// Texto de lo que toca hacer con un objetivo.
export function textoSituacion(progreso: ProgresoObjetivo, dinero: (importe: number) => string): string {
  // Ya conseguido.
  if (progreso.completado) return t('¡Conseguido!');
  // La fecha pasó sin llegar.
  if (progreso.vencido) return t('La fecha ya pasó · faltan {0}', dinero(progreso.falta));
  // Con fecha: lo que hay que apartar cada mes.
  if (progreso.aporteMensual !== null && progreso.mesesRestantes !== null) {
    // Último mes.
    if (progreso.mesesRestantes === 1) return t('Aparta {0} este mes', dinero(progreso.aporteMensual));
    // Varios meses.
    return t('Aparta {0} al mes · {1} meses', dinero(progreso.aporteMensual), progreso.mesesRestantes);
  }
  // Sin fecha: lo que falta.
  return t('Faltan {0}', dinero(progreso.falta));
}

// Componente de la fila.
export function FilaObjetivo({ progreso, nombreCuenta, corta }: Props) {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos.
  const estilos = useEstilos();
  // Formato de dinero.
  const dinero = useMoneda();
  // Objetivo.
  const { objetivo } = progreso;
  // Color de la barra: el del objetivo, o verde si ya está.
  const color = progreso.completado ? colores.ingreso : objetivo.color;
  // Dibujamos la fila.
  return (
    <View style={estilos.fila}>
      {/* Icono, nombre y porcentaje. */}
      <View style={estilos.cabecera}>
        <GemaIcono icono={objetivo.icono} color={objetivo.color} tamano={corta ? 30 : 38} />
        <View style={estilos.flexible}>
          <Text style={[texto.normal, estilos.fuerte]} numberOfLines={1}>
            {objetivo.nombre}
          </Text>
          {/* Fecha límite y cuenta (solo en la versión larga). */}
          {!corta && (objetivo.fecha || nombreCuenta) ? (
            <Text style={texto.secundario} numberOfLines={1}>
              {[objetivo.fecha ? t('Para el {0}', fechaCorta(objetivo.fecha)) : null, nombreCuenta ? t('En «{0}»', nombreCuenta) : null].filter(Boolean).join(' · ')}
            </Text>
          ) : null}
        </View>
        <Text style={[texto.normal, estilos.fuerte, { color }]}>{formatearPorcentaje(progreso.proporcion)}</Text>
      </View>
      {/* Barra de progreso. */}
      <BarraProgreso proporcion={progreso.proporcion} color={color} alto={corta ? 8 : 10} />
      {/* Cuánto llevas y qué toca. */}
      <View style={estilos.pie}>
        <Text style={texto.secundario}>{t('{0} de {1}', dinero(progreso.ahorrado), dinero(objetivo.meta))}</Text>
        <Text style={[texto.secundario, estilos.derecha, (progreso.completado || progreso.vencido) && { color }]} numberOfLines={1}>
          {textoSituacion(progreso, dinero)}
        </Text>
      </View>
    </View>
  );
}

// Estilos (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos(() => ({
  // Fila completa.
  fila: { gap: espacio.s },
  // Icono, nombre y porcentaje.
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  // Ocupa el espacio sobrante.
  flexible: { flex: 1, minWidth: 0 },
  // Pie: cantidades y situación.
  pie: { flexDirection: 'row', justifyContent: 'space-between', gap: espacio.s, flexWrap: 'wrap' },
  // Texto en negrita.
  fuerte: { fontWeight: '700' },
  // Texto alineado a la derecha.
  derecha: { textAlign: 'right', flexShrink: 1 },
}));
