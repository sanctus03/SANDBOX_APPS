// =============================================================================
// ACCESO AL ASISTENTE (SOLO EN INICIO)
// -----------------------------------------------------------------------------
// Una baldosa de cristal en Inicio (al lado de la de inversión) que abre el
// chat del asistente. Inicio es el único sitio desde el que se abre (no está
// en Ajustes).
// =============================================================================

// Navegación.
import { router } from 'expo-router';

// Baldosa de acceso.
import { BaldosaAcceso } from '@/compartido/componentes/BaldosaAcceso';
// Tema visual.
import { useTema } from '@/compartido/tema';
// Traducción de los textos al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Componente TarjetaAccesoAsistente.
export function TarjetaAccesoAsistente() {
  // Colores del modo actual.
  const { colores } = useTema();
  // Tarjeta con una fila pulsable.
  return (
    <BaldosaAcceso
      icono="chatbubbles" // Icono de chat.
      color={colores.ahorro} // Azul.
      titulo={t('Asistente')} // Título.
      detalle={t('Resuelve tus dudas, sin internet')} // Qué hace.
      onPress={() => router.push('/asistente')} // Abrir el chat.
    />
  );
}
