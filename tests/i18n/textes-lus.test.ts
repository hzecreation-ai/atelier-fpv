import fr from '@/i18n/fr.json';

const { fiche } = fr.bat;

/** La commande vocale cherche le mot affiché au début du nom lu (BUG-036, identite.md §9). */
it.each([
  ['+1 cycle', fiche.bouton_cycle, fiche['bouton_cycle.a11y_one']],
  ['+1 cycle, plusieurs', fiche.bouton_cycle, fiche['bouton_cycle.a11y_other']],
  ['-1', fiche.moins_un, fiche['moins_un.a11y']],
  ['Voir ce build', fr.build['comparer.voir'], fr.build['comparer.voir.a11y']],
])('« %s » : le nom lu commence par le texte affiché', (_nom, affiche, lu) => {
  expect(lu.startsWith(affiche)).toBe(true);
  expect(lu.length).toBeGreaterThan(affiche.length);
});
