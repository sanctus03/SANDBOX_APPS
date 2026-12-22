// =============================================================================
// PRESUPUESTOS · TARJETA DE RESUMEN
// -----------------------------------------------------------------------------
// En la pestaña Resumen (con un solo mes elegido): cómo vas con cada límite
// ese mes, con barras de cristal que se vuelven naranjas al 80 % y rojas al
// pasarte. Tocarla abre la pantalla de presupuestos.
// =============================================================================

// Navegación.
import { router } from 'expo-router';
// useMemo evita repetir cálculos.
import { useMemo } from 'react';

// Componentes compartidos.
import { Icono } from '@/compartido/componentes/Icono';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Traducción de los textos.
import { t } from '@/compartido/idioma/traducir';
// Tema visual.
import { useTema } from '@/compartido/tema';
// Datos de la app.
import { useAlmacen } from '@/datos/almacen';
// Seguimiento de los presupuestos.
import { seguimientoPresupuestos } from './calculos';
// Fila de una categoría.
import { FilaPresupuesto } from './FilaPresupuesto';

// Propiedades de la tarjeta.
interface Props {
  mes: string; // Mes que se ve ('AAAA-MM').
  frase: string; // El mes en una frase («este mes», «en noviembre»).
}

// Componente de la tarjeta (nada si no hay presupuestos).
export function TarjetaPresupuestos({ mes, frase }: Props) {
  // Colores del modo actual.
  const { colores } = useTema();
  // Datos del almacén.
  const presupuestos = useAlmacen((estado) => estado.presupuestos); // Límites.
  const movimientos = useAlmacen((estado) => estado.movimientos); // Movimientos.
  // Cómo va cada presupuesto ese mes.
  const seguimiento = useMemo(() => seguimientoPresupuestos(presupuestos, movimientos, mes), [presupuestos, movimientos, mes]);
  // Sin presupuestos, nada.
  if (seguimiento.length === 0) return null;
  // Dibujamos la tarjeta.
  return (
    <Tarjeta
      titulo={t('Presupuestos {0}', frase)} // Título.
      icono="speedometer-outline" // Icono.
      derecha={<Icono nombre="chevron-forward" tamano={18} color={colores.textoSecundario} />} // Flecha.
      onPress={() => router.push('/presupuestos')} // Abre la pantalla.
      etiquetaAccesible={t('Ver tus presupuestos')} // Texto leído.
    >
      {seguimiento.map((s) => (
        <FilaPresupuesto key={s.categoriaId} seguimiento={s} />
      ))}
    </Tarjeta>
  );
}
