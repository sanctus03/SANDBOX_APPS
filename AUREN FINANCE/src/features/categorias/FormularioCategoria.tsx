// =============================================================================
// FORMULARIO DE CATEGORÍA PROPIA (CREAR, EDITAR O BORRAR)
// -----------------------------------------------------------------------------
// Se abre como ventana desde Ajustes (apartado Categorías) o desde el
// formulario de un gasto o ingreso ("Nueva categoría"). Pide:
//   - Si es de gasto o de ingreso (solo al crearla).
//   - El nombre (por ejemplo, "Fiestas").
//   - Un icono de la galería: solo salen los que no usa otra categoría
//     (por ejemplo, el +18).
//   - Un color.
// Arriba se ve cómo quedará. Al guardar se vuelve a la pantalla anterior.
// Dirección: /categoria/nueva?tipo=gasto o /categoria/<id>.
// =============================================================================

// Navegación.
import { router, Stack, useLocalSearchParams } from 'expo-router';
// useState guarda lo que se va escribiendo.
import { useState } from 'react';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { CampoTexto } from '@/compartido/componentes/CampoTexto';
import { type NombreIcono } from '@/compartido/componentes/Icono';
import { Pantalla } from '@/compartido/componentes/Pantalla';
import { SelectorColor } from '@/compartido/componentes/SelectorColor';
import { SelectorIcono } from '@/compartido/componentes/SelectorIcono';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// Confirmación antes de borrar.
import { confirmar } from '@/compartido/utilidades';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Categorías de la app (para saber qué iconos y nombres están en uso).
import { CATEGORIAS } from '@/features/movimientos/categorias';
// Tipo de movimiento.
import type { TipoMovimiento } from '@/features/movimientos/tipos';
// Galería de iconos y colores.
import { COLORES_CATEGORIA, crearIdCategoria, iconosLibres, limpiarNombre, nombreRepetido } from './galeria';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Burbuja de cristal de color con un icono.
import { GemaIcono } from '@/compartido/componentes/GemaIcono';

// Componente de la pantalla.
export default function FormularioCategoria() {
  // Id de la categoría ('nueva' para crear) y tipo propuesto.
  const { id, tipo: tipoInicial } = useLocalSearchParams<{ id: string; tipo?: string }>();
  // Colores y textos del modo actual.
  const { texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Categorías propias guardadas.
  const propias = useAlmacen((estado) => estado.categoriasPropias);
  // Acciones del almacén.
  const guardarCategoria = useAlmacen((estado) => estado.guardarCategoria);
  const eliminarCategoria = useAlmacen((estado) => estado.eliminarCategoria);
  // Categoría que se edita (si existe).
  const existente = propias.find((c) => c.id === id) ?? null;
  // Todas las categorías (de la app y propias).
  const todas = [...CATEGORIAS, ...propias];
  // Iconos que se pueden elegir (los que no usa otra categoría).
  const libres = iconosLibres(todas, existente);

  // Datos del formulario (empiezan con los de la categoría o con valores por defecto).
  const [tipo, setTipo] = useState<TipoMovimiento>(existente?.tipo ?? (tipoInicial === 'ingreso' ? 'ingreso' : 'gasto')); // Tipo.
  const [nombre, setNombre] = useState(existente?.nombre ?? ''); // Nombre.
  const [icono, setIcono] = useState<NombreIcono | null>(existente?.icono ?? libres[0] ?? null); // Icono.
  const [color, setColor] = useState(existente?.color ?? COLORES_CATEGORIA[0]); // Color.

  // Nombre limpio.
  const limpio = limpiarNombre(nombre);
  // ¿Ya existe otra categoría del mismo tipo con ese nombre?
  const repetido = limpio !== '' && nombreRepetido(todas, limpio, tipo, existente?.id);
  // ¿Se puede guardar?
  const valido = limpio !== '' && !repetido && icono !== null;

  // Guarda la categoría y vuelve atrás.
  function guardar() {
    // Sin datos válidos no se guarda.
    if (!valido || !icono) return;
    // Guardamos (nueva o editada).
    guardarCategoria({ id: existente?.id ?? crearIdCategoria(), nombre: limpio, icono, color, tipo, propia: true });
    // Volvemos a la pantalla anterior.
    router.back();
  }

  // Borra la categoría tras confirmar.
  async function borrar() {
    // Solo si existe.
    if (!existente) return;
    // Pedimos confirmación.
    const aceptado = await confirmar(
      t('Borrar categoría'), // Título.
      t('Los movimientos de «{0}» pasarán a «{1}».', existente.nombre, existente.tipo === 'gasto' ? t('Otros gastos') : t('Otros ingresos')), // Mensaje.
      t('Borrar'), // Botón.
    );
    // Si acepta, la borramos y volvemos.
    if (aceptado) {
      // Borrado.
      eliminarCategoria(existente.id);
      // Volvemos.
      router.back();
    }
  }

  // Dibujamos el formulario.
  return (
    <Pantalla>
      {/* Título de la ventana. */}
      <Stack.Screen options={{ title: existente ? t('Editar categoría') : t('Nueva categoría') }} />

      {/* Vista previa: icono con su color y el nombre. */}
      <View style={estilos.vista}>
        <GemaIcono icono={icono ?? undefined} color={color} tamano={72} tamanoIcono={34} />
        <Text style={[texto.subtitulo, estilos.centrado]} numberOfLines={1}>
          {limpio || t('Nombre de la categoría')}
        </Text>
        <Text style={texto.secundario}>{tipo === 'gasto' ? t('Categoría de gasto') : t('Categoría de ingreso')}</Text>
      </View>

      {/* Tipo y nombre. */}
      <Tarjeta>
        {/* Gasto o ingreso (solo al crearla). */}
        {!existente ? (
          <SelectorOpciones<TipoMovimiento>
            etiqueta={t('Tipo')}
            opciones={[
              { valor: 'gasto', etiqueta: t('Gasto'), icono: 'arrow-up' }, // Gasto.
              { valor: 'ingreso', etiqueta: t('Ingreso'), icono: 'arrow-down' }, // Ingreso.
            ]}
            valor={tipo}
            onCambiar={setTipo}
          />
        ) : null}
        {/* Nombre. */}
        <CampoTexto
          etiqueta={t('Nombre')}
          valor={nombre}
          onCambiar={setNombre}
          placeholder={t('Por ejemplo: Fiestas')}
          error={repetido ? t('Ya tienes una categoría con ese nombre') : null}
        />
      </Tarjeta>

      {/* Galería de iconos libres. */}
      <Tarjeta titulo={t('Icono')} icono="apps-outline">
        <Text style={texto.secundario}>{t('Solo aparecen los iconos que no usa ninguna otra categoría.')}</Text>
        <SelectorIcono iconos={libres} valor={icono} color={color} onCambiar={setIcono} />
      </Tarjeta>

      {/* Colores. */}
      <Tarjeta titulo={t('Color')} icono="color-palette-outline">
        <SelectorColor colores={COLORES_CATEGORIA} valor={color} onCambiar={setColor} />
      </Tarjeta>

      {/* Guardar y borrar. */}
      <Boton titulo={existente ? t('Guardar cambios') : t('Crear categoría')} icono="checkmark" deshabilitado={!valido} onPress={guardar} />
      {existente ? <Boton titulo={t('Borrar categoría')} icono="trash-outline" variante="peligro" onPress={borrar} /> : null}
    </Pantalla>
  );
}

// Estilos del formulario (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos(() => ({
  // Vista previa centrada.
  vista: { alignItems: 'center', gap: espacio.xs, paddingVertical: espacio.s },
  // Texto centrado.
  centrado: { textAlign: 'center' },
}));
