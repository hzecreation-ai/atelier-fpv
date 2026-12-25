import { ETATS_BATTERIE, type EtatBatterie } from '../modele/batterie';
import { badgeEtat, batteriesProposees, estProposable } from './etats';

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
