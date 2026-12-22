// =============================================================================
// PESTAÑA «INTERNET» DE LA VENTANA DE DATOS (SANDBOX)
// -----------------------------------------------------------------------------
// Servicio (URL y clave), cuenta (correo y contraseña), estado y la pregunta de
// la primera vez.
// =============================================================================

// Estado.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Componentes y tema.
import { Boton, Campo } from '@/compartido/componentes';
import { ESPACIO, RADIO, useTema } from '@/compartido/tema';
// Sincronización.
import { crearCuenta, decidir, entrar, guardarServicio, salir, sincronizarAhora, textoEstado, useEstadoSincro } from '@/sincro/control';

export function PanelInternet() {
  const { colores } = useTema();
  const estado = useEstadoSincro();
  const { servicio, correo: cuenta, fase } = estado;
  // Lo escrito (null = el campo aún no se ha tocado y enseña lo guardado).
  const [url, setUrl] = useState<string | null>(null);
  const [clave, setClave] = useState<string | null>(null);
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  // Los campos del servicio se pliegan cuando ya está guardado.
  const [verServicio, setVerServicio] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; error: boolean } | null>(null);
  const [ocupado, setOcupado] = useState(false);

  // Hace algo enseñando su resultado y sin permitir pulsar dos veces.
  const hacer = async (accion: () => Promise<string | void>) => {
    if (ocupado) return;
    setOcupado(true);
    setAviso(null);
    try {
      const texto = await accion();
      if (texto) setAviso({ texto, error: false });
    } catch (e) {
      setAviso({ texto: e instanceof Error ? e.message : 'No se pudo hacer.', error: true });
    } finally {
      setOcupado(false);
    }
  };

  const guardar = () =>
    hacer(async () => {
      await guardarServicio(url ?? servicio?.url ?? '', clave ?? servicio?.clave ?? '');
      setVerServicio(false);
      return 'Guardado.';
    });
  const alEntrar = () =>
    hacer(async () => {
      await entrar(correo, contrasena);
      setContrasena('');
    });
  const alCrear = () =>
    hacer(async () => {
      const texto = await crearCuenta(correo, contrasena);
      setContrasena('');
      return texto;
    });

  const colorEstado = fase === 'error' ? colores.grave : fase === 'pendiente' || fase === 'preguntar' ? colores.aviso : colores.texto;

  return (
    <View style={estilos.panel}>
      <Text accessibilityLiveRegion="polite" style={[estilos.estado, { color: colorEstado }]}>
        {textoEstado(estado)}
      </Text>
      {aviso ? <Text style={[estilos.texto, { color: aviso.error ? colores.grave : colores.texto }]}>{aviso.texto}</Text> : null}

      {fase === 'preguntar' ? (
        <View style={[estilos.caja, { backgroundColor: colores.relleno }]}>
          <Text style={[estilos.texto, { color: colores.texto }]}>En este equipo ya hay datos y en tu cuenta de internet también. ¿Qué hacemos?</Text>
          <Boton tipo="primario" texto="Juntar los dos" onPress={() => void decidir('juntar')} />
          <Boton tipo="peligro" texto="Usar los de internet (se sustituyen los de este equipo)" onPress={() => void decidir('internet')} />
          <Text style={[estilos.pequeno, { color: colores.textoSecundario }]}>Si tienes dudas, guarda antes una copia de seguridad. Al juntar, lo apuntado por separado en los dos sitios puede salir repetido.</Text>
        </View>
      ) : null}

      {cuenta ? (
        <View style={estilos.grupo}>
          <Text style={[estilos.texto, { color: colores.textoSecundario }]}>Has entrado como {cuenta}</Text>
          <Boton tipo="primario" icono="sync-outline" texto="Sincronizar ahora" onPress={() => void sincronizarAhora()} />
          <Boton icono="log-out-outline" texto="Salir" onPress={() => void hacer(salir)} />
        </View>
      ) : servicio ? (
        <View style={estilos.grupo}>
          <Campo etiqueta="Correo" value={correo} onChangeText={setCorreo} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" />
          <Campo etiqueta="Contraseña" value={contrasena} onChangeText={setContrasena} secureTextEntry autoCapitalize="none" autoComplete="current-password" onSubmitEditing={alEntrar} />
          <Boton tipo="primario" icono="log-in-outline" texto="Entrar" onPress={alEntrar} />
          <Boton icono="person-add-outline" texto="Crear cuenta" onPress={alCrear} />
        </View>
      ) : null}

      {servicio ? (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: verServicio }} onPress={() => setVerServicio(!verServicio)} style={estilos.plegar}>
          <Text style={[estilos.pequeno, { color: colores.primario }]}>{verServicio ? 'Ocultar URL y clave' : 'Cambiar URL y clave'}</Text>
        </Pressable>
      ) : null}
      {!servicio || verServicio ? (
        <View style={estilos.grupo}>
          <Campo etiqueta="URL del proyecto" value={url ?? servicio?.url ?? ''} onChangeText={setUrl} placeholder="https://xxxx.supabase.co" autoCapitalize="none" autoCorrect={false} />
          <Campo etiqueta="Clave pública (publishable)" value={clave ?? servicio?.clave ?? ''} onChangeText={setClave} placeholder="sb_publishable_…" autoCapitalize="none" autoCorrect={false} />
          <Boton texto="Guardar URL y clave" onPress={guardar} />
        </View>
      ) : null}

      <Text style={[estilos.pequeno, { color: colores.textoSecundario }]}>
        Se sincronizan talleres, coches y cerrados. Los archivos adjuntos se quedan en cada equipo (en los demás solo se ve su ficha).
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  panel: { gap: ESPACIO.m },
  grupo: { gap: ESPACIO.s },
  caja: { gap: ESPACIO.s, padding: ESPACIO.m, borderRadius: RADIO.m },
  estado: { fontSize: 16, fontWeight: '600' },
  texto: { fontSize: 15, lineHeight: 21 },
  pequeno: { fontSize: 13, lineHeight: 18 },
  plegar: { minHeight: 36, justifyContent: 'center' },
});
