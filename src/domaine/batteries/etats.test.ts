import { ETATS_BATTERIE, type EtatBatterie } from '../modele/batterie';
import { badgeEtat, batteriesProposees, confirmationEtat, estProposable } from './etats';

describe('états de batterie', () => {
  it.each<[EtatBatterie, boolean, string | null]>([
    ['bonne', true, null],
    ['a_surveiller', true, null],
    ['gonflee', false, 'bat.etat.gonflee.badge'],
    ['retiree', false, 'bat.etat.retiree.badge'],
  ])('%s : proposable %s, badge %s', (etat, proposable, badge) => {
    expect(estProposable(etat)).toBe(proposable);
    expect(badgeEtat(etat)).toBe(badge);
  });

  it('ne propose que les batteries utilisables, dans l’ordre reçu', () => {
    const batteries = ETATS_BATTERIE.map((etat) => ({ id: etat, etat }));
    expect(batteriesProposees(batteries).map((b) => b.id)).toEqual(['bonne', 'a_surveiller']);
  });

  it('ne propose pas une batterie dont l’état est inconnu', () => {
    expect(estProposable('neuve' as EtatBatterie)).toBe(false);
  });
});

describe('confirmation avant de changer d’état', () => {
  const etat = (valeur: string) => ({ type: 'etat' as const, valeur });
  const GONFLEE = [etat('gonflee'), etat('retiree')];
  const JAMAIS = [etat('a_surveiller'), etat('retiree'), { type: 'chargee' as const, valeur: 'gonflee' }];
  const ACTUELS = [...ETATS_BATTERIE, null];

  it.each(ACTUELS)('%s vers « gonflée » ou « retirée » : jamais de question', (actuel) => {
    for (const choisi of ['gonflee', 'retiree'] as const) expect(confirmationEtat(actuel, choisi, GONFLEE)).toBeNull();
  });

  it.each(['bonne', 'a_surveiller'] as const)('vers « %s »', (choisi) => {
    // Gonflée : toujours, même si l'historique est vide.
    expect(confirmationEtat('gonflee', choisi, [])).toBe('bat.etat.quitter_gonflee');
    for (const actuel of ['retiree', null] as const) {
      expect(confirmationEtat(actuel, choisi, GONFLEE)).toBe('bat.etat.a_ete_gonflee');
      expect(confirmationEtat(actuel, choisi, JAMAIS)).toBeNull();
    }
    for (const actuel of ['bonne', 'a_surveiller'] as const) expect(confirmationEtat(actuel, choisi, GONFLEE)).toBeNull();
  });
});
