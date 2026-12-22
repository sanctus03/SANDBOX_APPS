// =============================================================================
// DESPLEGABLE "TUS CATEGORÍAS" (PESTAÑA MOVIMIENTOS)
// -----------------------------------------------------------------------------
// Está al final de la pestaña Movimientos (desde la versión 1.6 ya no está en
// Ajustes). Lista las categorías propias que ha creado el usuario (de gasto y
// de ingreso). Al tocar una se abre para cambiarla o borrarla. Los botones de
// abajo crean una nueva categoría de gasto o de ingreso. También se pueden
// crear desde el formulario de un gasto ("Nueva categoría").
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { FilaLista } from '@/compartido/componentes/Listas';
import { TarjetaDesplegable } from '@/compartido/componentes/TarjetaDesplegable';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Tipo de movimiento.
import type { TipoMovimiento } from '@/features/movimientos/tipos';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Abre el formulario de una categoría nueva del tipo indicado.
function nueva(tipo: TipoMovimiento) {
  // Navegamos a /categoria/nueva?tipo=...
  router.push({ pathname: '/categoria/[id]', params: { id: 'nueva', tipo } });
}

// Componente TarjetaCategorias.
export function TarjetaCategorias() {
  // Textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Categorías propias.
  const propias = useAlmacen((estado) => estado.categoriasPropias);
  // Dibujamos la tarjeta.
  return (
    <TarjetaDesplegable
      titulo={t('Tus categorías')}
      resumen={propias.length === 0 ? t('Crea categorías de gasto o de ingreso a tu medida') : t('{0} categorías propias', propias.length)}
      icono="pricetags-outline"
    >
      {/* Explicación o lista. */}
      {propias.length === 0 ? (
        <Text style={texto.secundario}>
          {t('Crea tus propias categorías de gasto o de ingreso con un icono de la galería (por ejemplo, «Fiestas» con el icono +18).')}</Text>
      ) : (
        propias.map((c) => (
          <FilaLista
            key={c.id} // Clave única.
            icono={c.icono} // Icono.
            colorIcono={c.color} // Color.
            titulo={c.nombre} // Nombre.
            subtitulo={c.tipo === 'gasto' ? t('Gasto') : t('Ingreso')} // Tipo.
            onPress={() => router.push({ pathname: '/categoria/[id]', params: { id: c.id } })} // Editar.
          />
        ))
      )}
      {/* Botones para crear. */}
      <View style={estilos.botones}>
        <Boton titulo={t('Nueva de gasto')} icono="add" variante="secundario" compacto onPress={() => nueva('gasto')} />
        <Boton titulo={t('Nueva de ingreso')} icono="add" variante="secundario" compacto onPress={() => nueva('ingreso')} />
      </View>
    </TarjetaDesplegable>
  );
}

// Estilos de la tarjeta.
const useEstilos = crearEstilos(() => ({
  // Fila de botones que salta de línea si no cabe.
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
}));
