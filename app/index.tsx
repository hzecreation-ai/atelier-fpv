import { Redirect } from 'expo-router';

import { premierOnglet } from '@/ui/onglets';

/** Ouverture de l'appli : premier onglet visible. */
export default function Ouverture() {
  return <Redirect href={`/${premierOnglet()}`} />;
}
