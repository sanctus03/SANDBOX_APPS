// =============================================================================
// LOGO DE LA CABECERA DE INICIO
// -----------------------------------------------------------------------------
// El logo de la app (la "A" verde con un gráfico de barras) centrado en la
// cabecera de la pestaña Inicio, en lugar del título. La imagen sale de
// assets/logo.png, que crea web-app/generar-iconos.py a partir del logo original.
// =============================================================================

// Image dibuja imágenes.
import { Image } from 'react-native';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Idioma elegido (para volver a dibujar los textos al cambiarlo).
import { useIdioma } from '@/compartido/idioma/useIdioma';

// Imagen del logo (con las esquinas redondeadas transparentes).
const LOGO = require('../../../assets/logo.png');

// Tamaño del logo en la cabecera, en píxeles.
const TAMANO = 36;

// Componente LogoCabecera.
export function LogoCabecera() {
  // Se vuelve a dibujar al cambiar el idioma (su texto usa t()).
  useIdioma();
  // Logo cuadrado; los lectores de pantalla lo leen como el nombre de la página.
  return <Image source={LOGO} style={{ width: TAMANO, height: TAMANO }} accessibilityRole="header" accessibilityLabel={t('Inicio')} />;
}
