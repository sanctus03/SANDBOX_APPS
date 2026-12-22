// Ruta de Expo Router: pestaña "Ajustes" (página de configuración, dirección /configuracion).
// Cada archivo dentro de src/app es una pantalla. Para mantener el código ordenado
// por funcionalidades, aquí solo se enlaza la pantalla que vive en src/features,
// envuelta en PestanaCongelable: mientras no se ve, no se redibuja (más fluidez).

// Pestaña que se congela al no verse.
import { PestanaCongelable } from '@/compartido/rendimiento/PestanaCongelable';
// La pantalla de verdad.
import PantallaConfiguracion from '@/features/configuracion/PantallaConfiguracion';

// Componente de la ruta.
export default function PestanaAjustes() {
  // Pantalla dentro de su envoltorio congelable.
  return (
    <PestanaCongelable>
      <PantallaConfiguracion />
    </PestanaCongelable>
  );
}
