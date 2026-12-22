// =============================================================================
// TARJETA "BLOQUEO Y CIFRADO" (AJUSTES)
// -----------------------------------------------------------------------------
// Desde aquí se protege la app:
//   - Poner un código (PIN de 6 cifras o contraseña) para abrir la app. Con
//     código, tus datos guardados quedan cifrados con él.
//   - Desbloquear con Face ID o huella (si el móvil lo permite desde la web).
//   - Elegir cuándo se bloquea sola al salir de la app.
//   - Bloquear ahora, cambiar el código o quitarlo.
// =============================================================================

// Hooks de React.
import { useEffect, useState } from 'react';
// Componentes básicos de React Native.
import { Text, View } from 'react-native';

// Componentes compartidos.
import { Boton } from '@/compartido/componentes/Boton';
import { Icono } from '@/compartido/componentes/Icono';
import { Interruptor } from '@/compartido/componentes/Interruptor';
import { SelectorOpciones } from '@/compartido/componentes/SelectorOpciones';
import { Tarjeta } from '@/compartido/componentes/Tarjeta';
// Tema visual.
import { crearEstilos, espacio, useTema } from '@/compartido/tema';
// ¿Tiene el móvil Face ID usable desde la web?
import { biometriaDisponible } from './biometria';
// ¿Hay cifrado en esta plataforma?
import { SEGURIDAD_DISPONIBLE } from './plataforma';
// Estado del bloqueo.
import { TIEMPOS_BLOQUEO, useSeguridad, type TipoCodigo } from './seguridad';
// Ventana para crear o comprobar el código.
import { VentanaCodigo } from './VentanaCodigo';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Texto de cada opción de bloqueo automático.
const ETIQUETAS_TIEMPO: Record<number, string> = {
  get 0() { return t('Al salir'); }, // Al momento.
  60: '1 min', // Un minuto.
  300: '5 min', // Cinco minutos.
  900: '15 min', // Quince minutos.
};

// Qué ventana está abierta: crear código, o comprobar el actual para cambiarlo o quitarlo.
type Ventana = { modo: 'crear'; actual?: string } | { modo: 'comprobar'; para: 'cambiar' | 'quitar' } | null;

// Mensaje bajo los botones.
interface Mensaje {
  texto: string; // Texto.
  error: boolean; // Rojo (error) o verde (todo bien).
}

// Componente TarjetaSeguridad.
export function TarjetaSeguridad() {
  // Colores y textos del modo actual.
  const { colores, texto } = useTema();
  // Estilos del modo actual.
  const estilos = useEstilos();
  // Estado del bloqueo.
  const codigoActivo = useSeguridad((s) => s.codigoActivo); // ¿Hay código?
  const tipoCodigo = useSeguridad((s) => s.tipoCodigo); // PIN o contraseña.
  const biometriaActiva = useSeguridad((s) => s.biometriaActiva); // ¿Face ID?
  const tiempoBloqueo = useSeguridad((s) => s.tiempoBloqueo); // Bloqueo automático.
  // ¿Tiene el móvil Face ID usable desde la web? (null = aún no se sabe).
  const [hayBiometria, setHayBiometria] = useState<boolean | null>(null);
  // Ventana abierta.
  const [ventana, setVentana] = useState<Ventana>(null);
  // Mensaje tras una acción.
  const [mensaje, setMensaje] = useState<Mensaje | null>(null);

  // Al aparecer, preguntamos si hay Face ID / huella.
  useEffect(() => {
    // Para no actualizar si la tarjeta ya no está.
    let activa = true;
    // Preguntamos.
    biometriaDisponible().then((hay) => activa && setHayBiometria(hay));
    // Al desaparecer, dejamos de escuchar.
    return () => {
      // Ya no está activa.
      activa = false;
    };
  }, []);

  // En la app nativa todavía no hay cifrado ni bloqueo.
  if (!SEGURIDAD_DISPONIBLE) {
    // Tarjeta informativa.
    return (
      <Tarjeta titulo={t('Bloqueo y cifrado')} icono="shield-checkmark-outline">
        {/* Explicación. */}
        <Text style={texto.secundario}>{t('El bloqueo con código y el cifrado de los datos están disponibles en la web app.')}</Text>
      </Tarjeta>
    );
  }

  // Recibe el código escrito en la ventana y hace lo que toque. Devuelve un error o null.
  async function alTerminarVentana(codigo: string, tipo: TipoCodigo): Promise<string | null> {
    // Estado actual de la ventana.
    const actual = ventana;
    // Si no hay ventana, nada.
    if (!actual) return null;
    // Cualquier fallo inesperado se muestra en la ventana.
    try {
      // Crear un código nuevo.
      if (actual.modo === 'crear') {
        // Si venimos de "cambiar", cambiamos usando el código actual; si no, activamos.
        if (actual.actual) await useSeguridad.getState().cambiarCodigo(actual.actual, codigo, tipo);
        // Activar por primera vez.
        else await useSeguridad.getState().activarCodigo(codigo, tipo);
        // Cerramos la ventana.
        setVentana(null);
        // Mensaje de éxito.
        setMensaje({ texto: actual.actual ? t('Código cambiado.') : t('Código activado. Tus datos quedan cifrados con él.'), error: false });
        // Sin error.
        return null;
      }
      // Comprobar el código actual para cambiarlo.
      if (actual.para === 'cambiar') {
        // Comprobamos que es el correcto (sin cambiar nada).
        const correcto = await useSeguridad.getState().comprobarCodigo(codigo);
        // Si no lo es, error.
        if (!correcto) return tipoCodigo === 'pin' ? t('Código incorrecto.') : t('Contraseña incorrecta.');
        // Si lo es, pasamos a crear el nuevo (recordando el actual).
        setVentana({ modo: 'crear', actual: codigo });
        // Sin error.
        return null;
      }
      // Comprobar el código actual para quitarlo.
      const quitado = await useSeguridad.getState().quitarCodigo(codigo);
      // Si no es correcto, error.
      if (!quitado) return tipoCodigo === 'pin' ? t('Código incorrecto.') : t('Contraseña incorrecta.');
      // Cerramos.
      setVentana(null);
      // Mensaje.
      setMensaje({ texto: t('Código quitado. Tus datos siguen cifrados con una llave de este dispositivo.'), error: false });
      // Sin error.
      return null;
    } catch {
      // Error inesperado.
      return t('No se ha podido guardar. Inténtalo de nuevo.');
    }
  }

  // Activa o desactiva Face ID.
  async function cambiarBiometria(activar: boolean) {
    // Quitamos el mensaje anterior.
    setMensaje(null);
    // Desactivar.
    if (!activar) {
      // Lo desactivamos.
      await useSeguridad.getState().desactivarBiometria();
      // Terminamos.
      return;
    }
    // Activar (aparece Face ID).
    const resultado = await useSeguridad.getState().activarBiometria();
    // Mensaje según el resultado.
    if (resultado === 'activada') setMensaje({ texto: t('Face ID / huella activado.'), error: false });
    // No disponible.
    else if (resultado === 'no-disponible')
      setMensaje({ texto: t('Tu móvil no permite usar Face ID desde la web app (hace falta iOS 18 o superior). Sigue usando tu código.'), error: true });
  }

  // Dibujamos la tarjeta.
  return (
    <Tarjeta titulo={t('Bloqueo y cifrado')} icono="shield-checkmark-outline">
      {/* Estado actual. */}
      <View style={estilos.fila}>
        {/* Candado: cerrado y verde si hay código; abierto si no. */}
        <Icono nombre={codigoActivo ? 'lock-closed' : 'lock-open-outline'} color={codigoActivo ? colores.ingreso : colores.textoSecundario} />
        {/* Explicación. */}
        <Text style={[texto.normal, estilos.flexible]}>
          {codigoActivo
            ? t('La app se abre con tu {0}. Sin él, tus datos guardados son ilegibles (cifrado AES-256).', tipoCodigo === 'pin' ? t('código') : t('contraseña'))
            : t('Tus datos están cifrados en este dispositivo (AES-256). Pon un código para que nadie pueda abrir la app ni leerlos sin él.')}
        </Text>
      </View>

      {/* Sin código: botón para ponerlo. */}
      {!codigoActivo ? <Boton titulo={t('Poner código')} icono="keypad-outline" onPress={() => setVentana({ modo: 'crear' })} /> : null}

      {/* Con código: opciones. */}
      {codigoActivo ? (
        <>
          {/* Face ID (solo si el móvil lo tiene). */}
          {hayBiometria ? (
            <Interruptor
              titulo={t('Desbloquear con Face ID o huella')}
              descripcion={t('Usa una llave de acceso del móvil. Tu código sigue funcionando.')}
              valor={biometriaActiva}
              onCambiar={cambiarBiometria}
            />
          ) : null}
          {/* Bloqueo automático. */}
          <SelectorOpciones<number>
            etiqueta={t('Bloquear al salir de la app')}
            opciones={TIEMPOS_BLOQUEO.map((s) => ({ valor: s, etiqueta: ETIQUETAS_TIEMPO[s] }))}
            valor={tiempoBloqueo}
            onCambiar={(s) => useSeguridad.getState().cambiarTiempoBloqueo(s)}
          />
          {/* Botones. */}
          <View style={estilos.botones}>
            {/* Bloquear ya. */}
            <Boton titulo={t('Bloquear ahora')} icono="lock-closed-outline" variante="secundario" compacto onPress={() => useSeguridad.getState().bloquear()} />
            {/* Cambiar el código. */}
            <Boton titulo={t('Cambiar código')} icono="keypad-outline" variante="secundario" compacto onPress={() => setVentana({ modo: 'comprobar', para: 'cambiar' })} />
            {/* Quitar el código. */}
            <Boton titulo={t('Quitar código')} icono="trash-outline" variante="peligro" compacto onPress={() => setVentana({ modo: 'comprobar', para: 'quitar' })} />
          </View>
        </>
      ) : null}

      {/* Mensaje tras una acción. */}
      {mensaje ? <Text style={[texto.secundario, { color: mensaje.error ? colores.gasto : colores.ingreso }]}>{mensaje.texto}</Text> : null}

      {/* Ventana del código. */}
      <VentanaCodigo
        visible={ventana !== null}
        modo={ventana?.modo ?? 'crear'}
        tipo={ventana?.modo === 'comprobar' ? (tipoCodigo ?? 'pin') : 'pin'}
        titulo={ventana?.modo === 'crear' ? (ventana.actual ? t('Código nuevo') : t('Poner código')) : ventana?.para === 'quitar' ? t('Quitar código') : t('Cambiar código')}
        onListo={alTerminarVentana}
        onCerrar={() => setVentana(null)}
      />
    </Tarjeta>
  );
}

// Estilos de la tarjeta.
const useEstilos = crearEstilos(() => ({
  // Fila con icono y texto.
  fila: { flexDirection: 'row', gap: espacio.s, alignItems: 'flex-start' },
  // Texto que ocupa el espacio sobrante.
  flexible: { flex: 1 },
  // Botones en fila que saltan de línea.
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
}));
