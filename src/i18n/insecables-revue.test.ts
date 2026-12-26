/** Revue du BUG-012 : ce que la règle ne doit jamais toucher, sur chaque texte de l'appli. */
import { nomProvisoire } from '@/ui/builds/dates';

import fr from './fr.json';
import { i18n } from './index';
import { rendreInsecables } from './insecables';

const aplatir = (valeur: unknown, cle = ''): [string, string][] =>
  typeof valeur === 'string'
    ? [[cle, valeur]]
    : Object.entries(valeur as object).flatMap(([nom, suite]) => aplatir(suite, cle ? `${cle}.${nom}` : nom));
const AVANT = aplatir(fr);
const APRES = new Map(aplatir(rendreInsecables(fr)));
const EMPLACEMENTS = /\{\{.*?\}\}|\$t\(.*?\)/g;
/** Tous les signes que la règle guette, et des unités. */
const PIEGE = 'Bob : « 5 g » ? 3 pouces ; 12 % ! 18:30 https://a.fr/?b=1 {{x}} $t(y : z)';

it('mêmes clés, pluriels compris, et mêmes emplacements dans chaque texte', () => {
  expect([...APRES.keys()]).toEqual(AVANT.map(([cle]) => cle));
  for (const [cle, texte] of AVANT) expect([cle, APRES.get(cle)!.match(EMPLACEMENTS)]).toEqual([cle, texte.match(EMPLACEMENTS)]);
});

it('chaque texte à valeurs : la valeur ressort telle quelle, comme avant la règle', () => {
  const sansFormat = AVANT.filter(([, texte]) => /\{\{\w+\}\}/.test(texte));
  expect(sansFormat.length).toBeGreaterThan(50);
  for (const [cle, texte] of sansFormat) {
    const noms = [...texte.matchAll(/\{\{(\w+)\}\}/g)].map(([, nom]) => nom);
    const rendu = i18n.services.interpolator.interpolate(
      APRES.get(cle)!, Object.fromEntries(noms.map((nom) => [nom, PIEGE])), 'fr', { escapeValue: false },
    );
    expect([cle, rendu.split(PIEGE).length - 1]).toEqual([cle, noms.length]);
  }
});

it('noms proposés pour un build, enregistrés dans la base : aucune espace insécable ajoutée', () => {
  const jour = new Date(2026, 11, 25);
  const premier = nomProvisoire([], jour, i18n.t);
  const noms = [premier, nomProvisoire([premier], jour, i18n.t), i18n.t('build.nom_copie', { nom: PIEGE })];
  expect(noms).toEqual(['Build du 25 déc.', 'Build du 25 déc. (2)', `${PIEGE} (copie)`]);
});
