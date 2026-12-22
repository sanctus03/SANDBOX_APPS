// =============================================================================
// ASISTENTE · PLAN MENSUAL, REPARTO, CAPACIDAD DE GASTO Y RESUMEN
// =============================================================================

// Ayuda para añadir el tema.
import { conTema } from './crear';

// Entradas sobre la planificación del mes.
export const PLAN = conTema('plan', [
  // Pestaña Plan.
  {
    id: 'plan-que-es',
    preguntas: ['Plan', '¿Para qué sirve la pestaña Plan?', 'Plan mensual', '¿Qué es el plan mensual?', 'Ingresos y gastos fijos'],
    claves: ['plan', 'plan mensual'],
    respuesta: 'En **Plan** configuras lo que **se repite cada mes**: tus **ingresos mensuales** (sueldo, pensión, alquiler que cobras...) y tus **gastos fijos** (alquiler, hipoteca, luz, internet, gimnasio, suscripciones...). Con eso la app calcula el mes antes de que ocurra. Cada uno tiene una casilla para marcarlo como **cobrado** o **pagado**.',
    ir: 'plan',
    relacionadas: ['sueldo-anadir', 'fijo-anadir', 'fijo-marcar'],
  },
  // Añadir sueldo.
  {
    id: 'sueldo-anadir',
    preguntas: ['¿Cómo añado mi sueldo?', 'Poner mi nómina', 'Añadir un ingreso mensual', 'Configurar mi salario', '¿Dónde pongo lo que cobro cada mes?', 'Añadir mi pensión'],
    claves: ['sueldo', 'nomina', 'ingreso mensual', 'salario'],
    respuesta: 'En **Plan → Añadir ingreso mensual**. Pon un nombre (por ejemplo «Sueldo»), el **importe neto** que recibes cada mes, la categoría, la cuenta donde lo cobras y el **día de cobro**. Si cambia cada mes, pon una estimación: al marcarlo como cobrado podrás ajustar el importe real.',
    ir: 'nuevoIngresoMensual',
    relacionadas: ['sueldo-cobrado', 'pagas-extra', 'bruto-neto'],
  },
  // Marcar sueldo como cobrado.
  {
    id: 'sueldo-cobrado',
    preguntas: ['He cobrado la nómina, ¿qué hago?', 'He cobrado', 'Ya he cobrado', 'Me han pagado la nómina', 'Ya cobré el sueldo', 'Marcar el sueldo como cobrado', 'Ya me han pagado', 'Cobro del sueldo', '¿Apunto el sueldo en movimientos?'],
    claves: ['cobrado', 'he cobrado'],
    respuesta: 'Ve a **Plan** y marca la casilla del sueldo como **Cobrado**. La app crea el ingreso real en Movimientos y **sube el saldo** de su cuenta. Si cobraste algo distinto (horas extra, por ejemplo), edita ese movimiento en Movimientos y la app usará el importe real. No lo apuntes además como ingreso extra o contará dos veces.',
    ir: 'plan',
    relacionadas: ['fijo-marcar', 'previsto-real'],
  },
  // Pagas extra.
  {
    id: 'pagas-extra',
    preguntas: ['¿Cómo pongo las pagas extra?', 'Tengo 14 pagas', 'Pagas prorrateadas', 'Paga extra de verano y Navidad', 'Paga doble en junio'],
    claves: ['pagas', 'prorrateadas', '14 pagas', 'paga extra'],
    respuesta: 'Si tus pagas extra vienen **prorrateadas** (12 nóminas iguales), no hagas nada especial. Si cobras **14 pagas**, pon como ingreso mensual tu nómina normal y, en junio y diciembre (o cuando las cobres), apunta la paga extra como **Ingreso** (botón **+** → Ingreso) en la categoría «Paga extra». Ese mes tendrás más capacidad de gasto según tu reparto.',
    relacionadas: ['ingreso-extra', 'sueldo-anadir'],
  },
  // Añadir gasto fijo.
  {
    id: 'fijo-anadir',
    preguntas: ['¿Cómo añado un gasto fijo?', 'Poner el alquiler', 'Añadir la hipoteca', 'Gastos que pago todos los meses', 'Añadir Netflix', 'Añadir una suscripción', 'Recibo de la luz', 'Gasto recurrente'],
    claves: ['gasto fijo', 'alquiler', 'hipoteca', 'suscripcion', 'recibo', 'gimnasio', 'netflix', 'spotify', 'luz', 'agua', 'internet', 'seguro'],
    respuesta: 'En **Plan → Añadir gasto fijo**. Pon el nombre (Alquiler, Luz, Gimnasio, Netflix...), el **importe que pagas cada mes**, la categoría, la cuenta y el **día de pago**. Si el importe varía (como la luz), pon una estimación: al marcarlo como pagado podrás poner el real. Si el día no existe ese mes (por ejemplo, 31 en febrero), se usa el último día.',
    ir: 'nuevoFijo',
    relacionadas: ['fijo-marcar', 'fijo-no-mensual', 'fijo-borrar'],
  },
  // Marcar gasto fijo pagado.
  {
    id: 'fijo-marcar',
    preguntas: ['¿Cómo marco un gasto fijo como pagado?', 'Ya he pagado el alquiler', 'Casilla de pagado', '¿Qué pasa al marcar pagado?', 'Desmarcar un gasto fijo', 'Me he equivocado al marcar pagado'],
    claves: ['pagado', 'marcar', 'casilla', 'desmarcar'],
    respuesta: 'En **Plan**, toca la casilla del gasto fijo. Al marcarlo **Pagado**, la app apunta el gasto real en Movimientos y **baja el saldo** de su cuenta. Si lo desmarcas, ese movimiento se borra y el saldo se corrige. Al importar un extracto, la app también marca solos los fijos que encuentra.',
    ir: 'plan',
    relacionadas: ['previsto-real', 'sueldo-cobrado'],
  },
  // Previsto y real.
  {
    id: 'previsto-real',
    preguntas: ['¿Qué diferencia hay entre previsto y real?', '¿Qué significa «Previsto»?', 'El gasto fijo sale como previsto', '¿Cuenta un gasto fijo aunque no lo haya pagado?', 'Importe previsto'],
    claves: ['previsto', 'real'],
    respuesta: 'Mientras no marques un ingreso o gasto fijo, **cuenta con su importe previsto** para que el mes salga bien desde el día 1. Cuando lo marcas como cobrado o pagado, se convierte en un movimiento **real** (que puedes editar si el importe fue distinto) y es ese el que cuenta.',
    relacionadas: ['fijo-marcar', 'capacidad-explicacion'],
  },
  // Borrar gasto fijo.
  {
    id: 'fijo-borrar',
    preguntas: ['¿Cómo quito un gasto fijo?', 'Me he dado de baja del gimnasio', 'Borrar una suscripción', 'Eliminar un ingreso mensual', 'Editar un gasto fijo', 'Cambiar el importe del alquiler'],
    claves: ['baja', 'eliminar gasto fijo', 'cambiar importe'],
    respuesta: 'En **Plan**, toca el gasto fijo o el ingreso mensual: puedes cambiar su importe, día, cuenta o categoría, o tocar **Eliminar gasto fijo** / **Eliminar ingreso mensual**. Los pagos que ya marcaste en meses anteriores se quedan en tu historial.',
    ir: 'plan',
    relacionadas: ['fijo-anadir'],
  },
  // Gastos no mensuales.
  {
    id: 'fijo-no-mensual',
    preguntas: ['¿Cómo pongo un gasto anual?', 'Seguro del coche que pago una vez al año', 'Gasto trimestral', 'El IBI', 'Gastos que no son mensuales', 'Pago cada tres meses'],
    claves: ['anual', 'trimestral', 'ibi', 'seguro', 'una vez al ano'],
    respuesta: 'El plan es mensual. Para un gasto **anual o trimestral** tienes dos opciones:\n• **Repartirlo**: añade un gasto fijo con la parte de cada mes (por ejemplo, un seguro de 600 € al año → 50 € al mes) y ve apartando ese dinero. Es lo más prudente.\n• **Apuntarlo cuando toque** como gasto normal en Movimientos.\nLa primera evita sustos el mes en que llega el recibo.',
    relacionadas: ['fijo-anadir', 'fondo-emergencia'],
  },
  // Reparto.
  {
    id: 'reparto-que-es',
    preguntas: ['¿Qué es el reparto?', '¿Cómo funciona el reparto?', 'Reparto de ingresos', 'Porcentajes de gasto, ahorro e inversión', 'Cambiar mi reparto', 'Plantillas del reparto'],
    claves: ['reparto', 'plantilla', 'porcentajes'],
    respuesta: 'El **reparto** decide qué parte de tus ingresos va a cada destino: **Gasto** (para vivir: fijos + día a día), **Ahorro** e **Inversión**, más las secciones que quieras añadir. Se cambia en **Ajustes → Tu dinero → Plantillas del reparto**: toca una plantilla rápida (Equilibrado 70/20/10, Ahorrador 60/30/10, Inversor 60/10/30 o 50/30/20) o **Personalizada** para elegir tú los porcentajes, en % o en euros. Deben sumar **100 %**.',
    ir: 'ajustes',
    relacionadas: ['reparto-plantilla-cual', 'reparto-seccion-propia', 'reparto-base'],
  },
  // Qué plantilla elegir.
  {
    id: 'reparto-plantilla-cual',
    preguntas: ['¿Qué reparto me recomiendas?', '¿Qué plantilla elijo?', '¿Qué plantilla uso?', '¿Cuál es el mejor reparto?', 'Equilibrado, ahorrador o inversor', '¿Qué porcentaje debo ahorrar?'],
    claves: ['recomiendas', 'mejor reparto', 'que plantilla'],
    respuesta: 'Depende de tu situación:\n• **Aún no tienes colchón** (3–6 meses de gastos ahorrados) → **Ahorrador** (60/30/10).\n• **Ya tienes colchón y quieres hacer crecer tu dinero** → **Inversor** (60/10/30).\n• **Quieres algo sencillo y sostenible** → **Equilibrado** (70/20/10) o la **regla 50/30/20**.\nSi tus gastos fijos son muy altos, empieza por lo que puedas (aunque sea un 5–10 % de ahorro) y súbelo poco a poco.',
    ir: 'ajustes',
    relacionadas: ['regla-50-30-20', 'fondo-emergencia', 'cuanto-ahorrar'],
  },
  // Secciones propias.
  {
    id: 'reparto-seccion-propia',
    preguntas: ['¿Cómo añado una sección al reparto?', 'Sección para viajes', 'Apartar dinero para un capricho', 'Secciones propias', 'Hucha para las vacaciones', 'Ahorrar para algo concreto'],
    claves: ['seccion', 'secciones', 'viajes', 'hucha'],
    respuesta: 'En **Ajustes → Tu dinero → Plantillas del reparto → Personalizada**, toca **Añadir sección**. Ponle nombre (por ejemplo «Viajes»), el porcentaje o los euros al mes y el **grupo** al que pertenece (gasto, ahorro o inversión): suma a ese grupo en los cálculos. Verás su dinero en **Resumen → Tu reparto**.',
    ir: 'ajustes',
    relacionadas: ['reparto-que-es', 'calc-objetivo'],
  },
  // Base del reparto.
  {
    id: 'reparto-base',
    preguntas: ['¿Qué es la base del reparto?', 'Todos mis ingresos o lo que queda tras los gastos fijos', 'Base del reparto', '¿Sobre qué se aplican los porcentajes?', 'Libre tras gastos fijos'],
    claves: ['base', 'tras gastos fijos'],
    respuesta: 'Es la cantidad sobre la que se aplican tus porcentajes (en **Ajustes → Tu dinero → Plantillas del reparto**, abajo):\n• **Todos mis ingresos** (por defecto): tus gastos fijos se pagan con la parte de gasto y lo que sobra es para el día a día.\n• **Lo que queda tras los gastos fijos**: primero se apartan los fijos y los porcentajes se aplican al resto; toda la parte de gasto es para el día a día.\nCon la segunda, ahorras e inviertes un poco menos, pero tienes más margen si tus fijos son altos.',
    ir: 'ajustes',
    relacionadas: ['capacidad-explicacion', 'reparto-que-es'],
  },
  // Porcentajes no suman 100.
  {
    id: 'reparto-100',
    preguntas: ['Los porcentajes no suman 100', 'No me deja guardar el reparto', 'Error al guardar el reparto', 'Ajustar el gasto para llegar a 100 %', '¿Puedo poner decimales en el reparto?'],
    claves: ['100', 'no suma', 'guardar reparto', 'decimales'],
    respuesta: 'El reparto solo se guarda si todas las secciones suman exactamente **100 %** (se admiten decimales). Si te falta o te sobra, toca **Ajustar el gasto para llegar a 100 %** y la app cuadra la parte de gasto por ti.',
    ir: 'ajustes',
    relacionadas: ['reparto-que-es'],
  },
  // Capacidad de gasto: explicación.
  {
    id: 'capacidad-explicacion',
    preguntas: ['¿Cómo se calcula la capacidad de gasto?', '¿Qué es la capacidad de gasto?', '¿De dónde sale lo que me queda para gastar?', 'Explícame el cálculo', '¿Qué significa «Te queda para gastar»?', '¿Qué es «Para el día a día»?'],
    claves: ['capacidad', 'calcula', 'dia a dia', 'calculo'],
    respuesta: 'Cada mes:\n1. **Ingresos** = ingresos mensuales + ingresos extra.\n2. **Parte de gasto** = ingresos × tu % de gasto (por ejemplo 70 %).\n3. **Para el día a día** = parte de gasto − gastos fijos.\n4. **Te queda para gastar** = día a día − lo que ya has gastado.\nEjemplo: sueldo 2.000 €, alquiler 600 €, reparto 70/20/10 → 1.400 € de gasto − 600 € = **800 €** para el día a día. En el mes actual también ves cuánto puedes gastar **al día** y, desde el día 7, a qué ritmo vas.',
    ir: 'resumen',
    relacionadas: ['capacidad', 'estado-mes', 'reparto-base'],
  },
  // Estados del mes.
  {
    id: 'estados-mes-explicacion',
    preguntas: ['¿Qué significa «Vas justo»?', '¿Qué significa «Te has pasado»?', '¿Qué es «Vas bien»?', 'Colores de la barra de gasto', 'La barra está en naranja', 'La barra está en rojo'],
    claves: ['vas justo', 'te has pasado', 'vas bien', 'barra', 'naranja'],
    respuesta: '• **Vas bien** (verde): has gastado menos del 85 % de lo que tienes para el día a día y, a tu ritmo, no te pasarás.\n• **Vas justo** (naranja): has gastado el 85 % o más, o a este ritmo te pasarás (se estima desde el día 7).\n• **Te has pasado** (rojo): ya gastaste más de tu capacidad, o tus gastos fijos no dejan nada para el día a día.\n• **Sin datos**: aún no hay ingresos en Plan.',
    relacionadas: ['estado-mes', 'me-he-pasado'],
  },
  // Fijos superan el presupuesto.
  {
    id: 'fijos-superan',
    preguntas: ['Mis gastos fijos superan la parte de gasto', '¿Por qué dice que los fijos superan el reparto?', 'Aviso de gastos fijos', 'No me queda nada para el día a día'],
    claves: ['superan', 'fijos superan'],
    respuesta: 'Significa que tus gastos fijos son **mayores que la parte de gasto** de tu reparto, así que no queda nada para el día a día. Opciones: **sube el % de gasto** en Ajustes → Tu dinero → Plantillas del reparto, cambia la base a **Lo que queda tras los gastos fijos**, o revisa tus fijos (suscripciones que no usas, tarifas de luz o móvil, seguros...).',
    ir: 'ajustes',
    relacionadas: ['reparto-base', 'reducir-gastos-fijos'],
  },
  // Me he pasado del presupuesto.
  {
    id: 'me-he-pasado',
    preguntas: ['Me he pasado del presupuesto, ¿qué hago?', 'He gastado demasiado este mes', 'Estoy en rojo este mes', 'Me he pasado gastando', 'No llego a fin de mes'],
    claves: ['me he pasado', 'demasiado', 'no llego'],
    respuesta: 'Tranquilo, pasa. Lo útil ahora:\n1. Mira **en qué se fue** (Resumen → ¿En qué se va tu dinero?) para detectar la categoría que se disparó.\n2. Para lo que queda de mes, limita los gastos no imprescindibles (ocio, restaurantes, compras).\n3. Si es puntual, cúbrelo con tu colchón; si se repite, quizá tu reparto es poco realista: ajusta los porcentajes o revisa los gastos fijos.\nPregúntame «¿en qué gasto más?» y te lo digo con tus datos.',
    relacionadas: ['categoria-top', 'consejos-ahorrar', 'fin-de-mes'],
  },
  // Resumen pestaña.
  {
    id: 'resumen-pestana',
    preguntas: ['¿Qué hay en la pestaña Resumen?', 'Resumen', 'Para qué sirve el resumen', 'Tarjetas del resumen', 'Pestaña de resumen'],
    claves: ['resumen', 'balance', 'tarjetas'],
    respuesta: 'En **Resumen**, para el periodo que elijas arriba:\n• **Balance**: lo que entró, lo que salió y lo que sobró, con su gráfico.\n• **Capacidad de gasto** (si es un solo mes).\n• **Tu reparto**: el dinero de cada sección.\n• **¿En qué se va tu dinero?**: gráfico circular por categoría.\n• **Ahorro e inversión**: lo que ganan tus ahorros e inversiones.',
    ir: 'resumen',
    relacionadas: ['periodo-elegir', 'grafico-quesitos', 'ahorro-inversion-tarjeta'],
  },
  // Elegir periodo.
  {
    id: 'periodo-elegir',
    preguntas: ['¿Cómo veo otro mes?', '¿Cómo veo varios meses?', 'Cambiar el mes', 'Ver el año entero', 'Resumen de los últimos 3 meses', 'Elegir periodo', 'Ver el mes pasado', 'Ruedas del mes'],
    claves: ['periodo', 'otro mes', 'varios meses', 'rango', 'ano entero'],
    respuesta: 'Arriba de **Resumen**, **Movimientos** o **Plan**, toca la barra del periodo. Se abren unas ruedas como las del iPhone:\n• **Un mes**: mueve *Mes* y *Año*.\n• **Varios meses** (Resumen y Movimientos): elige *Desde* y *Hasta*, o usa los atajos (últimos 3, 6 o 12 meses, este año, el año pasado).\nEl botón **Este mes** te devuelve al mes actual. El periodo es el mismo en las tres pestañas.',
    ir: 'resumen',
    relacionadas: ['resumen-pestana', 'comparar-mes'],
  },
  // Tarjeta ahorro e inversión.
  {
    id: 'ahorro-inversion-tarjeta',
    preguntas: ['¿Qué es la tarjeta Ahorro e inversión?', '¿Cuánto ganan mis ahorros?', 'Intereses y dividendos del periodo', 'Objetivo de ahorro frente a lo que sobró'],
    claves: ['ahorro e inversion', 'ganan', 'dividendos'],
    respuesta: 'En **Resumen**, la tarjeta **Ahorro e inversión** enseña lo que ganan tus ahorros e inversiones en el periodo: en los meses pasados, los intereses y dividendos **cobrados**; en el actual y los siguientes, lo **previsto** con la TAE o la rentabilidad de cada cuenta. También compara tu objetivo de ahorro + inversión con lo que realmente te sobró.',
    ir: 'resumen',
    relacionadas: ['intereses', 'objetivo-ahorro'],
  },
  // Guía de primeros pasos en Resumen.
  {
    id: 'sin-datos-resumen',
    preguntas: ['¿Por qué el resumen dice «Sin datos»?', 'El resumen está vacío', 'No me calcula la capacidad', 'Me sale la guía de bienvenida', 'No aparece cuánto puedo gastar'],
    claves: ['sin datos', 'vacio', 'bienvenida'],
    respuesta: 'La capacidad de gasto necesita saber cuánto ingresas. Añade tu sueldo en **Plan → Añadir ingreso mensual** (o un ingreso extra en Movimientos) y el resumen se calculará solo. Mientras tanto verás la guía de primeros pasos.',
    ir: 'nuevoIngresoMensual',
    relacionadas: ['sueldo-anadir', 'primeros-pasos'],
  },
]);
