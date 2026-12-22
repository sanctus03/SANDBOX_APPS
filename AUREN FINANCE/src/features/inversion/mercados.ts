// =============================================================================
// MERCADOS: QUÉ SE ENSEÑA Y DE DÓNDE SALEN LOS DATOS
// -----------------------------------------------------------------------------
// Los precios de los mercados los da TradingView con su widget gratuito
// "Market Overview" (resumen de mercados). Lo mostramos en un marco (iframe)
// que apunta directamente a la web de TradingView:
//
//   - La app no carga NINGÚN código de TradingView en su propia página: el marco
//     es otra web distinta, aislada por el navegador. Desde él no se puede leer
//     nada de la app (ni tus cuentas, ni tu código, ni tus datos cifrados).
//   - No hace falta ninguna clave ni contraseña (no hay nada secreto en la app).
//   - TradingView no recibe ningún dato tuyo: solo la lista de valores que se
//     quiere ver (la misma para todo el mundo) y, como cualquier web, tu IP.
//
// Los datos de algunas bolsas llegan con retraso (por ejemplo, la Bolsa de
// Madrid, unos 15 minutos); divisas y criptomonedas van en tiempo real.
// =============================================================================

// Idioma de la app.
import type { Idioma } from '@/compartido/idioma/idiomas';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Dirección del widget de TradingView (el contenido va en un marco aislado).
export const ORIGEN_WIDGET = 'https://www.tradingview-widget.com';
// Página de mercados de TradingView para abrirla aparte si el widget no carga.
export const PAGINA_MERCADOS = 'https://es.tradingview.com/markets/';

// Un valor del mercado: su símbolo en TradingView y el nombre que se ve.
export interface ValorMercado {
  s: string; // Símbolo de TradingView (MERCADO:CÓDIGO).
  d: string; // Nombre visible.
}

// Una pestaña del widget: título y valores.
export interface PestanaMercado {
  title: string; // Título de la pestaña.
  symbols: ValorMercado[]; // Valores que muestra.
}

// Pestañas que se muestran: primero el mercado nacional y después el resto del mundo.
export function pestanasMercados(): PestanaMercado[] {
  // Lista de pestañas (los títulos se traducen; los nombres de índices y empresas no).
  return [
    {
      title: t('España'), // Mercado nacional.
      symbols: [
        { s: 'BME:IBC', d: 'IBEX 35' }, // Índice de la Bolsa de Madrid.
        { s: 'BME:SAN', d: 'Banco Santander' }, // Banco.
        { s: 'BME:BBVA', d: 'BBVA' }, // Banco.
        { s: 'BME:ITX', d: 'Inditex' }, // Textil.
        { s: 'BME:IBE', d: 'Iberdrola' }, // Energía.
        { s: 'BME:TEF', d: 'Telefónica' }, // Telecomunicaciones.
        { s: 'BME:REP', d: 'Repsol' }, // Petróleo.
      ],
    },
    {
      title: t('Mundo'), // Grandes índices internacionales.
      symbols: [
        { s: 'FOREXCOM:SPXUSD', d: 'S&P 500' }, // EE. UU.
        { s: 'FOREXCOM:NSXUSD', d: 'Nasdaq 100' }, // EE. UU. (tecnológicas).
        { s: 'FOREXCOM:DJI', d: 'Dow Jones' }, // EE. UU.
        { s: 'TVC:SX5E', d: 'Euro Stoxx 50' }, // Zona euro.
        { s: 'INDEX:DEU40', d: 'DAX' }, // Alemania.
        { s: 'FOREXCOM:UKXGBP', d: 'FTSE 100' }, // Reino Unido.
        { s: 'INDEX:NKY', d: 'Nikkei 225' }, // Japón.
      ],
    },
    {
      title: t('Divisas y materias primas'), // Monedas, oro y petróleo.
      symbols: [
        { s: 'FX:EURUSD', d: 'EUR / USD' }, // Euro frente al dólar.
        { s: 'FX:EURGBP', d: 'EUR / GBP' }, // Euro frente a la libra.
        { s: 'TVC:GOLD', d: t('Oro') }, // Oro.
        { s: 'TVC:UKOIL', d: t('Petróleo Brent') }, // Petróleo de referencia en Europa.
      ],
    },
    {
      title: t('Cripto'), // Criptomonedas.
      symbols: [
        { s: 'BITSTAMP:BTCUSD', d: 'Bitcoin' }, // Bitcoin.
        { s: 'BITSTAMP:ETHUSD', d: 'Ethereum' }, // Ethereum.
      ],
    },
  ];
}

// Dirección completa del widget: idioma en la dirección y configuración (en JSON) detrás de "#".
export function urlWidgetMercados(idioma: Idioma, oscuro: boolean): string {
  // Configuración del widget "Market Overview".
  const configuracion = {
    colorTheme: oscuro ? 'dark' : 'light', // Colores claros u oscuros como la app.
    dateRange: '1D', // Evolución del día.
    showChart: true, // Con gráfico del valor elegido.
    locale: idioma, // Idioma de los textos del widget.
    isTransparent: true, // Fondo transparente (se ve el de la tarjeta).
    showSymbolLogo: true, // Logos de las empresas.
    showFloatingTooltip: false, // Sin ventanitas al pasar por encima.
    width: '100%', // Todo el ancho del marco.
    height: '100%', // Todo el alto del marco.
    tabs: pestanasMercados(), // Pestañas con sus valores.
  };
  // Dirección: el idioma como parámetro y la configuración codificada tras "#" (no viaja al servidor).
  return `${ORIGEN_WIDGET}/embed-widget/market-overview/?locale=${idioma}#${encodeURIComponent(JSON.stringify(configuracion))}`;
}
