// =============================================================================
// MODO PRIVADO · TARJETA DE AJUSTES
// -----------------------------------------------------------------------------
// En Ajustes → Seguridad y privacidad: un interruptor para ocultar las cifras
// ahora mismo y otro para que se oculten solas cada vez que se abre la app
// (también al desbloquearla tras salir de ella).
// =============================================================================

// Componentes compartidos.
import { Interruptor } from '@/compartido/componentes/Interruptor';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Almacén de datos.
import { useAlmacen } from '@/datos/almacen';

// Componente de la tarjeta.
export function TarjetaPrivacidad() {
  // ¿Está encendido ahora?
  const modoPrivado = useAlmacen((estado) => estado.modoPrivado);
  // ¿Se enciende al abrir la app?
  const privadoAlAbrir = useAlmacen((estado) => estado.privadoAlAbrir);
  // Acciones.
  const cambiarModoPrivado = useAlmacen((estado) => estado.cambiarModoPrivado);
  const cambiarPrivadoAlAbrir = useAlmacen((estado) => estado.cambiarPrivadoAlAbrir);
  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo={t('Modo privado')} icono="eye-off-outline">
      {/* Ocultar ahora. */}
      <Interruptor
        titulo={t('Ocultar las cifras')}
        descripcion={t('Todas las cantidades se ven como «••••». También desde el ojo de la cabecera de Inicio.')}
        valor={modoPrivado}
        onCambiar={cambiarModoPrivado}
      />
      {/* Ocultar al abrir. */}
      <Interruptor
        titulo={t('Ocultar las cifras al abrir la app')}
        descripcion={t('Cada vez que abras o desbloquees la app, empezará con las cifras ocultas.')}
        valor={privadoAlAbrir}
        onCambiar={cambiarPrivadoAlAbrir}
      />
    </Tarjeta>
  );
}
