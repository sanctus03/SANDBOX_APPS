// Ruta de Expo Router: pestaña "Inicio" (página principal, dirección /).
// Cada archivo dentro de src/app es una pantalla. Para mantener el código ordenado
// por funcionalidades, aquí solo se enlaza la pantalla que vive en src/features,
// envuelta en PestanaCongelable: mientras no se ve, no se redibuja (más fluidez).

// Pestaña que se congela al no verse.
import { PestanaCongelable } from '@/compartido/rendimiento/PestanaCongelable';
// La pantalla de verdad.
import PantallaInicio from '@/features/inicio/PantallaInicio';

// Componente de la ruta.
export default function PestanaInicio() {
  // Pantalla dentro de su envoltorio congelable.
  return (
    <PestanaCongelable>
      <PantallaInicio />
    </PestanaCongelable>
  );
}
