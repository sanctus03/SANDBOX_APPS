// =============================================================================
// BARRA DE PESTAÑAS INFERIOR
// -----------------------------------------------------------------------------
// Define las 5 pestañas de la app, su orden, su icono y su título:
//   Inicio · Resumen · Movimientos · Plan · Ajustes
// Mantener pulsada la pestaña Inicio abre «Personalizar Inicio» (1.7).
// Desde la 1.6.5 la barra es una píldora de cristal que flota sobre el
// contenido (src/compartido/cristal/BarraPestanas.tsx) y cada pestaña dibuja
// su propia cabecera de cristal con el título grande (dentro de Pantalla), así
// que aquí se ocultan las cabeceras del navegador.
// Al cambiar de pestaña, la nueva entra con un pequeño desplazamiento (salvo
// con "Reducir movimiento").
// =============================================================================

// Tabs es el navegador de pestañas inferiores (versión JavaScript, igual en iOS, Android y web).
import { Tabs } from 'expo-router/js-tabs';

// Componente de icono y su tipo.
import { Icono, type NombreIcono } from '@/compartido/componentes/Icono';
// Barra de pestañas flotante de cristal.
import { BarraPestanas } from '@/compartido/cristal/BarraPestanas';
// ¿Hay que reducir el movimiento?
import { useMovimientoReducido } from '@/compartido/efectos/efectos';
// Idioma elegido (para volver a dibujar los nombres de las pestañas al cambiarlo).
import { useIdioma } from '@/compartido/idioma/useIdioma';
// Precarga de las pestañas en los ratos libres (el primer toque en cada una es instantáneo).
import { usePrecargarPestanas } from '@/compartido/rendimiento/usePrecargarPestanas';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Abrir la hoja «Personalizar Inicio» (pulsación larga en la pestaña Inicio).
import { abrirPersonalizarInicio } from '@/features/inicio/personalizar';

// Crea la función que dibuja el icono de una pestaña: relleno si está activa y de contorno si no.
function iconoPestana(activo: NombreIcono, inactivo: NombreIcono) {
  // Devolvemos un componente con nombre que recibe el color, el tamaño y si la pestaña está activa.
  return function IconoPestana({ color, size, focused }: { color: unknown; size: number; focused: boolean }) {
    // String(color) convierte el color al formato de texto que espera nuestro componente Icono.
    return <Icono nombre={focused ? activo : inactivo} color={String(color)} tamano={size} />;
  };
}

// Componente de la barra de pestañas.
export default function LayoutPestanas() {
  // ¿Sin animaciones? (ajuste del móvil o de la app).
  const reducido = useMovimientoReducido();
  // Al cambiar el idioma se vuelven a escribir los nombres de las pestañas.
  useIdioma();
  // En los ratos libres, preparamos ocultas las demás pestañas.
  usePrecargarPestanas();
  // Dibujamos las pestañas.
  return (
    <Tabs
      tabBar={(props) => <BarraPestanas {...props} />} // Barra flotante de cristal.
      screenOptions={{
        headerShown: false, // Cada pestaña dibuja su cabecera de cristal (en Pantalla).
        sceneStyle: { backgroundColor: 'transparent' }, // Fondo transparente: se ve el aura.
        animation: reducido ? 'none' : 'shift', // Cambio de pestaña con un pequeño desplazamiento.
      }}
    >
      {/* Pestaña Inicio (página principal): dinero total, accesos rápidos, tu mes y tus cuentas.
          Una pulsación larga abre «Personalizar Inicio». */}
      <Tabs.Screen
        name="index"
        options={{ title: 'Auren Finance', tabBarLabel: t('Inicio'), tabBarIcon: iconoPestana('home', 'home-outline') }}
        listeners={{ tabLongPress: abrirPersonalizarInicio }}
      />
      {/* Pestaña Resumen (del periodo elegido arriba). */}
      <Tabs.Screen
        name="resumen"
        options={{ title: t('Resumen'), tabBarLabel: t('Resumen'), tabBarIcon: iconoPestana('pie-chart', 'pie-chart-outline') }}
      />
      {/* Pestaña Movimientos. */}
      <Tabs.Screen
        name="movimientos"
        options={{ title: t('Movimientos'), tabBarLabel: t('Movimientos'), tabBarIcon: iconoPestana('swap-vertical', 'swap-vertical-outline') }}
      />
      {/* Pestaña Plan: ingresos mensuales y gastos fijos. */}
      <Tabs.Screen
        name="plan"
        options={{ title: t('Plan mensual'), tabBarLabel: t('Plan'), tabBarIcon: iconoPestana('calendar', 'calendar-outline') }}
      />
      {/* Pestaña Ajustes. */}
      <Tabs.Screen
        name="configuracion"
        options={{ title: t('Ajustes'), tabBarLabel: t('Ajustes'), tabBarIcon: iconoPestana('settings', 'settings-outline') }}
      />
    </Tabs>
  );
}
