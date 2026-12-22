// =============================================================================
// ASISTENTE · SINÓNIMOS
// -----------------------------------------------------------------------------
// Grupos de palabras que significan lo mismo para el asistente. La primera de
// cada grupo es la "oficial": cualquier otra se cambia por ella antes de buscar,
// tanto en la pregunta como en la base de conocimiento. Así "pasta", "pelas" o
// "money" encuentran las respuestas que hablan de "dinero".
//
// Se comparan las RAÍCES (ver texto.ts), así que basta con escribir una forma de
// cada palabra: "ahorrar" ya cubre "ahorro", "ahorros", "ahorrando"...
//
// Para añadir un sinónimo: escríbelo en su grupo, sin tildes o con ellas (da igual).
// =============================================================================

// Limpieza del texto y raíces.
import { normalizar, raiz } from './texto';

// Grupos de sinónimos. La primera palabra de cada grupo es la oficial.
const GRUPOS: string[][] = [
  // Dinero.
  ['dinero', 'pasta', 'pelas', 'plata', 'guita', 'money', 'cash', 'capital'],
  // Gastar y gasto.
  ['gastar', 'gasto', 'gaste', 'gastado', 'gastamos', 'spend', 'spending', 'expense', 'expenses', 'desembolso', 'pagado_'],
  // Ingresar e ingreso.
  ['ingreso', 'ingresar', 'ingresado', 'cobro', 'cobrar', 'cobrado', 'income'],
  // Sueldo.
  ['sueldo', 'nomina', 'salario', 'salary'],
  // Ahorrar.
  ['ahorrar', 'ahorro', 'ahorrado', 'save', 'saving', 'savings', 'guardar_dinero'],
  // Invertir.
  ['invertir', 'inversion', 'invierto', 'invertido', 'invest', 'investment', 'investing', 'inversor'],
  // Cuenta del banco.
  ['cuenta', 'account', 'cartilla', 'libreta'],
  // Banco.
  ['banco', 'bank', 'entidad', 'caja'],
  // Borrar.
  ['borrar', 'eliminar', 'quitar', 'suprimir', 'delete', 'remove', 'deshacer_', 'limpiar'],
  // Añadir.
  ['anadir', 'agregar', 'crear', 'nuevo', 'nueva', 'meter', 'apuntar', 'anotar', 'registrar', 'add', 'insertar', 'introducir', 'poner'],
  // Cambiar.
  ['cambiar', 'editar', 'modificar', 'corregir', 'actualizar_', 'arreglar', 'edit', 'change'],
  // Contraseña y código.
  ['codigo', 'contrasena', 'clave', 'password', 'passcode', 'pin', 'contrasenya'],
  // Huella y cara.
  ['faceid', 'face', 'huella', 'biometria', 'biometrico', 'touchid', 'cara', 'dactilar', 'fingerprint'],
  // Bloquear.
  ['bloquear', 'bloqueo', 'lock', 'cerrar_con_llave', 'proteger', 'proteccion'],
  // Copia de seguridad.
  ['copia', 'backup', 'respaldo', 'exportar_', 'salvaguarda'],
  // Recuperar.
  ['recuperar', 'restaurar', 'importar_copia', 'restore', 'cargar_copia', 'volver_a_tener'],
  // Categoría.
  ['categoria', 'category', 'tipo_de_gasto', 'etiqueta', 'clasificar', 'clasificacion'],
  // Gasto fijo.
  ['fijo', 'recurrente', 'mensual_', 'periodico', 'domiciliado', 'domiciliacion', 'recibo', 'suscripcion_fija'],
  // Móvil.
  ['movil', 'iphone', 'smartphone', 'phone', 'dispositivo', 'tablet'],
  // Funcionar.
  ['funcionar', 'funciona', 'work', 'working', 'furula', 'rula'],
  // Error y fallo.
  ['error', 'fallo', 'falla', 'bug', 'problema', 'pete', 'peta', 'crash', 'roto', 'colgado', 'cuelga', 'congelado'],
  // Idioma.
  ['idioma', 'lengua', 'language', 'traducir', 'traduccion'],
  // Inglés.
  ['ingles', 'english'],
  // Modo oscuro.
  ['oscuro', 'dark'],
  // Modo claro.
  ['claro', 'light'],
  // Moneda.
  ['moneda', 'divisa', 'currency', 'dolar', 'unidad_monetaria'],
  // Extracto.
  ['extracto', 'pdf', 'statement', 'movimientos_del_banco'],
  // Impuesto.
  ['impuesto', 'hacienda', 'tax', 'taxes', 'tributar', 'tributo', 'tributacion', 'fisco', 'agencia_tributaria'],
  // Declaración de la renta.
  ['renta', 'declaracion'],
  // Intereses.
  ['interes', 'intereses', 'rendimiento', 'interest', 'remuneracion', 'remunerada', 'remunerado'],
  // Rentabilidad.
  ['rentabilidad', 'retorno', 'return', 'beneficio', 'ganancia', 'plusvalia', 'profit', 'rentar', 'rinde', 'renta_'],
  // Pérdida.
  ['perdida', 'perder', 'minusvalia', 'loss', 'pierdo', 'perdido_dinero'],
  // Acción de bolsa.
  ['accion', 'acciones', 'stock', 'stocks', 'share', 'shares'],
  // Bolsa.
  ['bolsa', 'mercado', 'mercados', 'market', 'markets', 'parque'],
  // Criptomonedas.
  ['cripto', 'criptomoneda', 'bitcoin', 'btc', 'ethereum', 'eth', 'crypto', 'criptoactivo', 'blockchain'],
  // Fondo de inversión.
  ['fondo', 'fund', 'funds'],
  // Indexado.
  ['indexado', 'indice', 'index', 'indexed'],
  // Deuda.
  ['deuda', 'debo', 'deber', 'debt', 'prestamo', 'credito', 'loan', 'financiacion', 'financiar', 'aplazar'],
  // Hipoteca.
  ['hipoteca', 'mortgage', 'hipotecario'],
  // Presupuesto.
  ['presupuesto', 'budget', 'limite', 'tope'],
  // Mes.
  ['mes', 'mensual', 'month', 'monthly', 'mensualmente'],
  // Hoy.
  ['hoy', 'today'],
  // Semana.
  ['semana', 'week', 'semanal'],
  // Año.
  ['ano', 'anual', 'year', 'anualmente', 'annual'],
  // Cuánto.
  ['cuanto', 'cuanta', 'cuantos', 'cuantas', 'cantidad'],
  // Ver o mirar.
  ['ver', 'mirar', 'consultar', 'see', 'show', 'mostrar', 'enseñar', 'visualizar', 'revisar'],
  // Gráfico.
  ['grafico', 'grafica', 'chart', 'diagrama', 'tarta', 'quesito', 'quesitos', 'pastel', 'circular'],
  // Calendario.
  ['calendario', 'calendar', 'agenda'],
  // Datos.
  ['dato', 'datos', 'data', 'informacion', 'info'],
  // Seguro.
  ['seguro', 'seguridad', 'safe', 'security', 'secure', 'privado', 'privacidad', 'privacy', 'confidencial'],
  // Cifrar.
  ['cifrar', 'cifrado', 'encriptar', 'encriptado', 'encrypt', 'encrypted', 'encryption', 'codificar'],
  // Internet.
  ['internet', 'conexion', 'wifi', 'online', 'offline', 'red', 'datos_moviles', 'cobertura'],
  // Instalar.
  ['instalar', 'install', 'descargar', 'download', 'bajar_app', 'pantalla_de_inicio'],
  // Actualizar.
  ['actualizar', 'actualizacion', 'update', 'version', 'nueva_version', 'upgrade'],
  // Reparto.
  ['reparto', 'repartir', 'distribucion', 'distribuir', 'plantilla'],
  // Capacidad de gasto.
  ['capacidad', 'margen', 'disponible', 'queda', 'quedan', 'sobra', 'sobrar', 'restante', 'left', 'resta'],
  // Previsión.
  ['prevision', 'proyeccion', 'estimacion', 'futuro', 'predecir', 'forecast', 'prever', 'previsto', 'estimar'],
  // Ayuda.
  ['ayuda', 'help', 'socorro', 'auxilio', 'duda', 'dudas', 'pregunta', 'preguntas'],
  // Saludo.
  ['hola', 'ey', 'holi'],
  // Agradecimiento.
  ['gracias', 'thanks', 'thank', 'agradecido', 'agradezco', 'genial', 'perfecto', 'guay'],
  // Despedida.
  ['adios', 'chao', 'chau', 'bye', 'hasta_luego', 'nos_vemos', 'luego'],
  // Saldo.
  ['saldo', 'balance_cuenta'],
  // Tarjeta de crédito.
  ['tarjeta', 'card', 'visa', 'mastercard', 'amex'],
  // Efectivo.
  ['efectivo', 'metalico', 'billete', 'billetes', 'monedas', 'monedero'],
  // Inflación.
  ['inflacion', 'ipc', 'inflation', 'subida_de_precios', 'carestia'],
  // Pensión y jubilación.
  ['jubilacion', 'pension', 'retirement', 'jubilarme', 'jubilar'],
  // Riesgo.
  ['riesgo', 'arriesgado', 'risk', 'peligro', 'peligroso', 'volatil', 'volatilidad'],
  // Comisión.
  ['comision', 'comisiones', 'fee', 'fees', 'coste', 'costes', 'gastos_de_gestion', 'ter'],
  // Estafa.
  ['estafa', 'timo', 'fraude', 'scam', 'chiringuito', 'enganar', 'engano', 'piramidal'],
  // Transferencia.
  ['transferencia', 'traspasar_dinero', 'transfer', 'bizum', 'enviar_dinero', 'mover_dinero', 'pasar_dinero'],
  // Emergencia.
  ['emergencia', 'colchon', 'imprevisto', 'imprevistos', 'emergency', 'urgencia'],
  // Consejo.
  ['consejo', 'consejos', 'recomendacion', 'recomiendas', 'recomendar', 'truco', 'trucos', 'sugerencia'],
  // Mejorar.
  ['mejorar', 'optimizar', 'improve', 'aumentar'],
  // Reducir.
  ['reducir', 'recortar', 'bajar', 'disminuir', 'menos', 'reduce', 'cut', 'rebajar'],
  // Olvidar.
  ['olvidar', 'olvide', 'olvidado', 'forgot', 'forget', 'recuerdo'],
  // Lento.
  ['lento', 'lenta', 'slow', 'tarda', 'lag', 'lagea'],
];

// Mapa raíz → raíz oficial, construido una sola vez al cargar el archivo.
const MAPA = new Map<string, string>();

// Rellenamos el mapa con cada grupo.
for (const grupo of GRUPOS) {
  // Raíz de la palabra oficial (la primera del grupo).
  const oficial = raiz(normalizar(grupo[0]));
  // Recorremos todas las palabras del grupo (también la oficial).
  for (const palabra of grupo) {
    // Las que tienen "_" son notas de varias palabras: no se usan como sinónimo de una sola.
    if (palabra.includes('_')) continue;
    // Raíz de esta palabra.
    const r = raiz(normalizar(palabra));
    // Si ya estaba en otro grupo, se queda el primero (los grupos de arriba mandan).
    if (!MAPA.has(r)) MAPA.set(r, oficial);
  }
}

// Devuelve la raíz oficial de una raíz (o la misma si no tiene sinónimos).
export function raizOficial(r: string): string {
  // Buscamos en el mapa.
  return MAPA.get(r) ?? r;
}

// Raíces de todas las palabras con sinónimo (para entender faltas de ortografía en ellas).
const CON_SINONIMO = [...MAPA.keys()];

// Devuelve las raíces de todas las palabras con sinónimo.
export function raicesConSinonimo(): string[] {
  // Lista creada al cargar el archivo.
  return CON_SINONIMO;
}
