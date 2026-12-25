import { useState } from 'react';

import { chargerCatalogue, type Catalogue } from '@/catalogue/chargeur';

/** `null` : lecture impossible. L'échec n'est pas gardé en mémoire, une nouvelle lecture peut réussir. */
function lire(): Catalogue | null {
  try {
    return chargerCatalogue();
  } catch {
    return null;
  }
}

export function useCatalogue() {
  const [catalogue, setCatalogue] = useState(lire);
  return { catalogue, reessayer: () => setCatalogue(lire()) };
}
