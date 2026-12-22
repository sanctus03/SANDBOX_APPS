// =============================================================================
// BANDA «SANDBOX · pruebas»
// -----------------------------------------------------------------------------
// Franja morada en lo alto de la cabecera para no confundir nunca esta versión
// de pruebas con la real. A la derecha, un punto con el estado de la
// sincronización; al tocar la franja se abre Datos → Internet.
// =============================================================================

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ESPACIO, RADIO } from '@/compartido/tema';
import { textoEstado, useEstadoSincro, type Fase } from '@/sincro/control';

// Colores propios (iguales en claro y oscuro) y el del punto según el estado.
const FONDO = '#6B21A8';
const PUNTOS: Record<Fase, string> = {
  'sin-configurar': '#C4B5D9',
  fuera: '#C4B5D9',
  sincronizando: '#7CC0FF',
  sincronizado: '#4ADE80',
  pendiente: '#FBBF24',
  preguntar: '#FBBF24',
  error: '#F87171',
};
const CORTOS: Record<Fase, string> = {
  'sin-configurar': 'solo este equipo',
  fuera: 'solo este equipo',
  sincronizando: 'sincronizando',
  sincronizado: 'sincronizado',
  pendiente: 'pendiente',
  preguntar: 'elige qué datos',
  error: 'error',
};

export function BandaSandbox({ onPress }: { onPress: () => void }) {
  const estado = useEstadoSincro();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Versión de pruebas. Internet: ${textoEstado(estado)}`} onPress={onPress} style={estilos.banda}>
      <Text style={estilos.titulo}>SANDBOX · pruebas</Text>
      <View style={estilos.estado}>
        <View style={[estilos.punto, { backgroundColor: PUNTOS[estado.fase] }]} />
        <Text style={estilos.texto}>{CORTOS[estado.fase]}</Text>
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  banda: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: ESPACIO.s, backgroundColor: FONDO, borderRadius: RADIO.s, paddingHorizontal: ESPACIO.m, minHeight: 28 },
  titulo: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  estado: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  punto: { width: 10, height: 10, borderRadius: 5 },
  texto: { color: '#FFFFFF', fontSize: 12 },
});
