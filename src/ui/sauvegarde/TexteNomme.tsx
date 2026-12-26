import { Texte } from '../composants/Texte';
import { sansLiant } from '../textes';

/** Texte qui commence par « Batterie B-07 » : ce début ressort, comme sur la maquette. */
export function TexteNomme({ texte, nom }: { texte: string; nom: string }) {
  const fin = texte.indexOf(nom, texte.search(/\s/)) + nom.length; // après le premier mot : « B » est aussi dans « Batterie »
  return (
    <Texte accessibilityLabel={sansLiant(texte)}>
      <Texte fort>{texte.slice(0, fin)}</Texte>
      {texte.slice(fin)}
    </Texte>
  );
}
