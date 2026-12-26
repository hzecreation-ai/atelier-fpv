import { useState } from 'react';

const AU_DEPART = 10;
/** Un fichier abîmé peut avoir des milliers de lignes : en afficher trop d'un coup bloquerait le téléphone. */
const PAR_APPUI = 200;

/** Les dix premiers éléments, puis la suite avec « Tout voir ». */
export function useDepliage<T>(elements: readonly T[]) {
  const [limite, setLimite] = useState(AU_DEPART);
  return {
    visibles: elements.slice(0, limite),
    caches: Math.max(0, elements.length - limite),
    deplier: () => setLimite(limite + PAR_APPUI),
  };
}
