// Ruta de Expo Router: pestaña "Plan" (ingresos mensuales y gastos fijos, dirección /plan).
// Cada archivo dentro de src/app es una pantalla. Para mantener el código ordenado
// por funcionalidades, aquí solo se enlaza la pantalla que vive en src/features,
// envuelta en PestanaCongelable: mientras no se ve, no se redibuja (más fluidez).

// Pestaña que se congela al no verse.
import { PestanaCongelable } from '@/compartido/rendimiento/PestanaCongelable';
// La pantalla de verdad.
import PantallaPlanMensual from '@/features/plan-mensual/PantallaPlanMensual';

// Componente de la ruta.
export default function PestanaPlan() {
  // Pantalla dentro de su envoltorio congelable.
  return (
    <PestanaCongelable>
      <PantallaPlanMensual />
    </PestanaCongelable>
  );
}
