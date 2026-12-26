import { Texte } from '../composants/Texte';

/** Texte qui commence par « Batterie B-07 » : ce début ressort, comme sur la maquette. */
export function TexteNomme({ texte, nom }: { texte: string; nom: string }) {
  const fin = texte.indexOf(nom) + nom.length;
  return (
    <Texte>
      <Texte fort>{texte.slice(0, fin)}</Texte>
      {texte.slice(fin)}
    </Texte>
  );
}
