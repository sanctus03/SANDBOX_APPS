// =============================================================================
// BANDA «SANDBOX · pruebas»
// -----------------------------------------------------------------------------
// Franja morada en lo alto de la cabecera para no confundir nunca esta versión
// de pruebas con la real. Al tocarla se abre Datos → Internet. El estado de la
// sincronización lo enseña IndicadorSincro (bajo el título), igual que en la real.
// =============================================================================

import { Pressable, StyleSheet, Text } from 'react-native';

import { ESPACIO, RADIO } from '@/compartido/tema';

// Color propio, igual en claro y oscuro.
const FONDO = '#6B21A8';

export function BandaSandbox({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Versión de pruebas. Abrir Datos › Internet" onPress={onPress} style={estilos.banda}>
      <Text style={estilos.titulo}>SANDBOX · pruebas</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  banda: { alignItems: 'center', justifyContent: 'center', backgroundColor: FONDO, borderRadius: RADIO.s, paddingHorizontal: ESPACIO.m, minHeight: 28 },
  titulo: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
});
