// =============================================================================
// CORTINAS: PRIVACIDAD Y ERROR DE LOS DATOS
// -----------------------------------------------------------------------------
//   - CortinaPrivacidad: tapa la app con el logo mientras está en segundo plano
//     (así la vista previa del selector de apps no enseña tus saldos).
//   - PantallaErrorDatos: aparece si los datos cifrados no se pueden leer.
//     Ofrece reintentar o, como último recurso, borrar y empezar de cero para
//     después recuperar una copia de seguridad.
// =============================================================================

// Componentes básicos de React Native.
import { Image, StyleSheet, Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
// Tema visual.
import { crearEstilos, espacio, radio, useTema } from '@/compartido/tema';
// Confirmaciones.
import { confirmar } from '@/compartido/utilidades';
// Estado del bloqueo.
import { useSeguridad } from './seguridad';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Logo de la app.
const LOGO = require('../../../assets/logo.png');

// Cortina que tapa la app.
export function CortinaPrivacidad() {
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Capa que cubre toda la pantalla con el logo en el centro.
  return (
    <View style={estilos.cortina}>
      {/* Logo. */}
      <Image source={LOGO} style={estilos.logo} accessibilityLabel="Auren Finance" />
    </View>
  );
}

// Pantalla de error de los datos.
export function PantallaErrorDatos() {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Mensaje del error.
  const error = useSeguridad((s) => s.error);

  // Vuelve a intentarlo recargando la app.
  function reintentar() {
    // En la web recargamos la página; en otros casos, volvemos a iniciar la seguridad.
    if (typeof location !== 'undefined' && typeof location.reload === 'function') location.reload();
    // Volvemos a iniciar.
    else useSeguridad.getState().iniciar();
  }

  // Último recurso: borrar y empezar de cero.
  async function empezarDeCero() {
    // Confirmación (no se puede deshacer).
    const aceptado = await confirmar(
      t('Empezar de cero'), // Título.
      t('Se borrarán los datos guardados en este dispositivo. Después podrás recuperar una copia de seguridad desde Ajustes. No se puede deshacer.'), // Mensaje.
      t('Borrar y empezar'), // Botón.
    );
    // Si acepta, borramos.
    if (aceptado) await useSeguridad.getState().borrarTodoYEmpezar();
  }

  // Dibujamos la pantalla.
  return (
    <View style={estilos.error}>
      {/* Icono de aviso. */}
      <Icono nombre="alert-circle-outline" tamano={48} color={colores.aviso} />
      {/* Título. */}
      <Text style={[texto.subtitulo, estilos.centrado]}>{t('No se pueden abrir tus datos')}</Text>
      {/* Explicación. */}
      <Text style={[texto.secundario, estilos.centrado]}>
        {error ?? t('Ha ocurrido un error inesperado.')}{' '}{t('Prueba a reintentar. Si sigue fallando, puedes empezar de cero y recuperar tu copia de seguridad.')}</Text>
      {/* Reintentar. */}
      <Boton titulo={t('Reintentar')} icono="refresh-outline" onPress={reintentar} />
      {/* Empezar de cero. */}
      <Boton titulo={t('Borrar y empezar de cero')} icono="trash-outline" variante="peligro" onPress={empezarDeCero} />
    </View>
  );
}

// Estilos de las cortinas.
const useEstilos = crearEstilos((c) => ({
  // Cortina que cubre toda la pantalla.
  cortina: { ...StyleSheet.absoluteFill, backgroundColor: c.fondo, alignItems: 'center', justifyContent: 'center' },
  // Logo.
  logo: { width: 88, height: 88, borderRadius: radio.l },
  // Pantalla de error centrada.
  error: { flex: 1, backgroundColor: c.fondo, alignItems: 'center', justifyContent: 'center', padding: espacio.xl, gap: espacio.m },
  // Texto centrado.
  centrado: { textAlign: 'center', maxWidth: 420 },
}));
