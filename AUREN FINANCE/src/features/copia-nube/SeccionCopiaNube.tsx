// =============================================================================
// SECCIÓN "COPIA AUTOMÁTICA EN DROPBOX" (DENTRO DE LA TARJETA DE COPIA)
// -----------------------------------------------------------------------------
// Aparece en Ajustes, dentro de la tarjeta "Copia de seguridad":
//   - Sin conectar: explica qué hace y el botón "Conectar Dropbox" (antes pide
//     la contraseña con la que se cifrarán las copias).
//   - Conectada: cuándo se guardó la última copia (o el problema, si lo hay),
//     y los botones "Guardar ahora", "Recuperar desde Dropbox" y "Desconectar".
//   - Al conectar con la app vacía (móvil nuevo), ofrece recuperar la copia
//     más reciente de tu Dropbox.
// Solo se muestra en la web app (con cifrado).
// =============================================================================

// useState guarda lo que cambia en la sección (ventana abierta, lista de copias...).
import { useState } from 'react';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
// Fechas en el formato de la app.
import { aFechaTexto, fechaCorta } from '@/compartido/fechas';
// Traducción de los textos al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// Tema visual.
import { crearEstilos, espacio, radio, useTema } from '@/compartido/tema';
// Pedir confirmación.
import { confirmar } from '@/compartido/utilidades';
// Contraseña de la copia (cifrada en el dispositivo).
import { leerContrasenaCopia, recordarContrasenaCopia } from '@/features/seguridad/boveda';
// Ventana de contraseña.
import { VentanaContrasena } from '@/features/seguridad/VentanaContrasena';
// Unión de la copia en la nube con la app.
import {
  bajarCopiaNube,
  conectarDropbox,
  desconectarDropbox,
  guardarAhoraEnNube,
  listarCopiasNube,
  NUBE_DISPONIBLE,
  olvidarAvisosNube,
  useCopiaNube,
  type EstadoNube,
} from './copiaAutomatica';
// Tipo de un archivo de la nube.
import type { ArchivoNube } from './dropbox';

// Lo que recibe la sección.
interface Props {
  // Recupera el texto de una copia (lo hace la tarjeta: descifra, pide confirmación y sustituye los datos).
  recuperarTexto: (contenido: string) => Promise<void>;
}

// Fecha y hora cortas de un momento ISO, en la hora del móvil: "3 dic 2026, 12:40".
export function momentoCorto(iso: string): string {
  // Momento como fecha.
  const fecha = new Date(iso);
  // Si no es una fecha válida, lo devolvemos tal cual.
  if (Number.isNaN(fecha.getTime())) return iso;
  // Hora y minutos con dos cifras.
  const hora = `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;
  // Día corto + hora.
  return `${fechaCorta(aFechaTexto(fecha))}, ${hora}`;
}

// Texto del estado de la copia automática y si es un aviso (true) o va bien (false).
function textoEstado(nube: EstadoNube): { texto: string; aviso: boolean } {
  // Subiendo.
  if (nube.subiendo) return { texto: t('Guardando la copia en Dropbox…'), aviso: false };
  // Problemas.
  if (nube.problema === 'sesion') return { texto: t('Dropbox ya no deja guardar copias (se ha quitado el permiso). Vuelve a conectarlo.'), aviso: true };
  // Dropbox lleno.
  if (nube.problema === 'espacio') return { texto: t('Tu Dropbox está lleno: no se ha podido guardar la copia.'), aviso: true };
  // Sin conexión.
  if (nube.problema === 'red') return { texto: t('Sin conexión: la copia se guardará con tu próximo cambio o al volver a abrir la app.'), aviso: true };
  // Sin contraseña.
  if (nube.problema === 'contrasena') return { texto: t('Falta la contraseña de las copias. Vuelve a elegirla para seguir guardando.'), aviso: true };
  // Otro problema.
  if (nube.problema === 'otro') return { texto: t('No se ha podido guardar la copia en Dropbox. Se volverá a intentar con tu próximo cambio.'), aviso: true };
  // Todo bien, con una copia hecha.
  if (nube.ultimaCopia) return { texto: t('Copia automática activada. Última copia: {0}.', momentoCorto(nube.ultimaCopia)), aviso: false };
  // Todo bien, aún sin copias.
  return { texto: t('Copia automática activada. La primera copia se guardará con tu próximo cambio.'), aviso: false };
}

// Componente de la sección.
export function SeccionCopiaNube({ recuperarTexto }: Props) {
  // Colores y estilos de texto del modo actual.
  const { colores, texto } = useTema();
  // Estilos de la sección.
  const estilos = useEstilos();
  // Estado de la copia en la nube.
  const nube = useCopiaNube();
  // Ventana de contraseña: 'conectar' (antes de ir a Dropbox), 'contrasena' (solo volver a elegirla) o null.
  const [ventana, setVentana] = useState<'conectar' | 'contrasena' | null>(null);
  // Contraseña recordada (para rellenar la ventana), o null.
  const [ultimaContrasena, setUltimaContrasena] = useState<string | null>(null);
  // Copias de Dropbox que se están enseñando para elegir una (null = lista cerrada).
  const [copias, setCopias] = useState<ArchivoNube[] | null>(null);
  // ¿Hay una operación en marcha? (para no pulsar dos veces).
  const [ocupado, setOcupado] = useState(false);
  // Error de la última operación de la sección (texto), o null.
  const [error, setError] = useState<string | null>(null);

  // En la app nativa (o sin cifrado) no hay copia en la nube.
  if (!NUBE_DISPONIBLE) return null;

  // Abre la ventana de contraseña (ya rellena con la de la última copia, si la hay).
  async function abrirVentana(modo: 'conectar' | 'contrasena') {
    // Quitamos el error anterior.
    setError(null);
    // Contraseña recordada (null si no hay).
    setUltimaContrasena(await leerContrasenaCopia().catch(() => null));
    // Abrimos la ventana.
    setVentana(modo);
  }

  // Cierra la ventana y olvida de la memoria la contraseña recordada.
  function cerrarVentana() {
    // Sin ventana.
    setVentana(null);
    // Sin contraseña en memoria.
    setUltimaContrasena(null);
  }

  // Al aceptar la contraseña: la guarda (cifrada) y va a Dropbox o vuelve a intentar la copia.
  async function aceptarContrasena(contrasena: string): Promise<string | null> {
    // Intentamos guardarla.
    try {
      // La guardamos cifrada en el dispositivo (es la de las copias manuales y las automáticas).
      await recordarContrasenaCopia(contrasena);
      // Si estábamos conectando, vamos a Dropbox (la app se cierra y vuelve al terminar).
      if (ventana === 'conectar') {
        // A Dropbox.
        await conectarDropbox();
        // Sin error.
        return null;
      }
      // Si solo había que volver a elegirla, cerramos y guardamos ya la copia.
      cerrarVentana();
      // Copia ahora.
      await guardarAhoraEnNube();
      // Sin error.
      return null;
    } catch {
      // Error para la ventana.
      return t('No se ha podido guardar la contraseña. Inténtalo de nuevo.');
    }
  }

  // Ejecuta una operación con el indicador de "ocupado" y enseña su error, si lo hay.
  async function operar(tarea: () => Promise<void>) {
    // Si ya hay otra, nada.
    if (ocupado) return;
    // Ocupado.
    setOcupado(true);
    // Sin error anterior.
    setError(null);
    // Intentamos la operación.
    try {
      // La tarea.
      await tarea();
    } catch (fallo) {
      // Mensaje del error (o uno genérico).
      setError(fallo instanceof Error && fallo.message ? fallo.message : t('No se ha podido conectar con Dropbox. Inténtalo de nuevo.'));
    } finally {
      // Libre.
      setOcupado(false);
    }
  }

  // Abre (o cierra) la lista de copias de Dropbox.
  function alternarLista() {
    // Si está abierta, la cerramos.
    if (copias) return setCopias(null);
    // Si no, la cargamos.
    void operar(async () => {
      // Copias de la más reciente a la más antigua.
      const lista = await listarCopiasNube();
      // Si no hay ninguna, avisamos.
      if (lista.length === 0) throw new Error(t('Todavía no hay copias en tu Dropbox.'));
      // La enseñamos.
      setCopias(lista);
    });
  }

  // Recupera una copia de Dropbox (la tarjeta pide la contraseña si hace falta y confirmación).
  function recuperar(archivo: ArchivoNube) {
    // Operación.
    void operar(async () => {
      // Texto de la copia (cifrado).
      const contenido = await bajarCopiaNube(archivo);
      // Cerramos la lista y los avisos.
      setCopias(null);
      // Sin avisos de "hay copias".
      olvidarAvisosNube();
      // La tarjeta se encarga del resto.
      await recuperarTexto(contenido);
    });
  }

  // Desconecta Dropbox tras confirmar.
  async function desconectar() {
    // Pedimos confirmación.
    const aceptado = await confirmar(
      t('Desconectar Dropbox'), // Título.
      t('Se dejarán de guardar copias automáticas. Las copias que ya están en tu Dropbox no se borran.'), // Mensaje.
      t('Desconectar'), // Botón.
    );
    // Si acepta, desconectamos.
    if (aceptado) void operar(desconectarDropbox);
  }

  // Estado de la copia (texto y si es un aviso).
  const estado = textoEstado(nube);
  // Color del texto de estado: aviso en rojo, bien en verde.
  const colorEstado = estado.aviso ? colores.gasto : colores.ingreso;

  // Dibujamos la sección.
  return (
    <View style={estilos.seccion}>
      {/* Título de la sección con el logo de Dropbox. */}
      <View style={estilos.fila}>
        {/* Logo. */}
        <Icono nombre="logo-dropbox" color={colores.primario} tamano={20} />
        {/* Título. */}
        <Text style={texto.subtitulo}>{t('Copia automática en Dropbox')}</Text>
      </View>

      {/* Conectando (al volver de Dropbox). */}
      {nube.cargando ? <Text style={texto.secundario}>{t('Conectando con Dropbox…')}</Text> : null}

      {/* Sin conectar: explicación y botón. */}
      {!nube.conectada && !nube.cargando ? (
        <>
          {/* Explicación. */}
          <Text style={texto.secundario}>
            {t('Conecta tu Dropbox y la app guardará sola una copia cifrada unos segundos después de cada cambio. Dropbox no puede leerla y la app solo ve su propia carpeta.')}
          </Text>
          {/* Botón para conectar. */}
          <Boton titulo={t('Conectar Dropbox')} icono="logo-dropbox" onPress={() => void abrirVentana('conectar')} />
        </>
      ) : null}

      {/* Conectada: estado y botones. */}
      {nube.conectada ? (
        <>
          {/* Estado de la copia. */}
          <View style={estilos.fila}>
            {/* Icono según el estado. */}
            <Icono nombre={estado.aviso ? 'alert-circle-outline' : 'checkmark-circle-outline'} color={colorEstado} tamano={18} />
            {/* Texto del estado. */}
            <Text style={[texto.normal, estilos.flexible, { color: colorEstado }]}>{estado.texto}</Text>
          </View>
          {/* Copias encontradas al conectar con la app vacía. */}
          {nube.copiasParaRecuperar ? (
            <View style={estilos.oferta}>
              {/* Pregunta. */}
              <Text style={texto.normal}>
                {t('Hay copias en tu Dropbox. ¿Quieres recuperar la más reciente ({0})?', momentoCorto(nube.copiasParaRecuperar[0].fecha))}
              </Text>
              {/* Botón para recuperarla. */}
              <Boton titulo={t('Recuperar la más reciente')} icono="refresh-outline" onPress={() => recuperar((nube.copiasParaRecuperar as ArchivoNube[])[0])} deshabilitado={ocupado} />
            </View>
          ) : null}
          {/* Si Dropbox quitó el permiso: volver a conectar. */}
          {nube.problema === 'sesion' ? <Boton titulo={t('Volver a conectar Dropbox')} icono="logo-dropbox" onPress={() => void abrirVentana('conectar')} /> : null}
          {/* Si falta la contraseña: volver a elegirla. */}
          {nube.problema === 'contrasena' ? <Boton titulo={t('Elegir contraseña de las copias')} icono="key-outline" onPress={() => void abrirVentana('contrasena')} /> : null}
          {/* Guardar ahora. */}
          <Boton titulo={t('Guardar ahora en Dropbox')} icono="cloud-upload-outline" variante="secundario" onPress={() => void operar(guardarAhoraEnNube)} deshabilitado={ocupado || nube.subiendo} />
          {/* Recuperar desde Dropbox (abre o cierra la lista de copias). */}
          <Boton titulo={copias ? t('Cerrar la lista de copias') : t('Recuperar desde Dropbox')} icono="cloud-download-outline" variante="secundario" onPress={alternarLista} deshabilitado={ocupado} />
          {/* Lista de copias para elegir. */}
          {copias ? (
            <View style={estilos.lista}>
              {copias.map((archivo) => (
                // Un botón por copia, con su fecha.
                <Boton key={archivo.ruta} titulo={momentoCorto(archivo.fecha)} icono="document-lock-outline" variante="secundario" compacto onPress={() => recuperar(archivo)} deshabilitado={ocupado} />
              ))}
            </View>
          ) : null}
          {/* Desconectar. */}
          <Boton titulo={t('Desconectar Dropbox')} icono="close-circle-outline" variante="peligro" compacto onPress={() => void desconectar()} deshabilitado={ocupado} />
        </>
      ) : null}

      {/* Error al conectar o de la última operación. */}
      {nube.errorConexion || error ? (
        <View style={estilos.fila}>
          {/* Icono de aviso. */}
          <Icono nombre="alert-circle-outline" color={colores.gasto} tamano={18} />
          {/* Texto del error. */}
          <Text style={[texto.normal, estilos.flexible, { color: colores.gasto }]}>{error ?? nube.errorConexion}</Text>
        </View>
      ) : null}

      {/* Ventana de contraseña (antes de conectar o para volver a elegirla). */}
      <VentanaContrasena
        visible={ventana !== null}
        titulo={t('Contraseña de las copias')}
        explicacion={t('Las copias se cifran con esta contraseña antes de salir del móvil (al menos 8 caracteres). La necesitarás para recuperarlas en otro dispositivo. Si la olvidas, nadie podrá abrirlas.')}
        crear
        inicial={ultimaContrasena}
        textoBoton={ventana === 'conectar' ? t('Continuar a Dropbox') : t('Guardar contraseña')}
        onEnviar={aceptarContrasena}
        onCerrar={cerrarVentana}
      />
    </View>
  );
}

// Estilos de la sección (cambian con el modo claro u oscuro).
const useEstilos = crearEstilos((c) => ({
  // Sección separada de lo anterior por una línea fina.
  seccion: { gap: espacio.s, borderTopWidth: 1, borderTopColor: c.borde, paddingTop: espacio.m, marginTop: espacio.xs },
  // Fila de icono y texto.
  fila: { flexDirection: 'row', gap: espacio.s, alignItems: 'center' },
  // Elemento que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Recuadro de la oferta de recuperar.
  oferta: { gap: espacio.s, padding: espacio.m, borderRadius: radio.m, backgroundColor: c.primarioSuave },
  // Lista de copias.
  lista: { gap: espacio.xs },
}));
