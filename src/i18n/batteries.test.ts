import { badgeEtat } from '@/domaine/batteries/etats';
import { ETATS_BATTERIE } from '@/domaine/modele/batterie';

import { i18n } from './index';

describe('textes des batteries (besoins §6.6)', () => {
  it.each([
    ['bonne', 'Bonne'],
    ['a_surveiller', 'À surveiller'],
    ['gonflee', 'Gonflée'],
    ['retiree', 'Retirée'],
  ] as const)('libellé de l’état %s', (etat, texte) => {
    expect(i18n.t(`bat.etat.${etat}`)).toBe(texte);
  });

  it('trouve les textes dont la clé prolonge celle d’un libellé', () => {
    expect(i18n.t('bat.etat.gonflee.badge')).toBe('Gonflée : ne plus utiliser');
    expect(i18n.t('bat.etat.a_surveiller.aide')).toMatch(/^Par exemple : léger gonflement/);
    expect(i18n.t('bat.etat.gonflee.alerte')).toMatch(/jamais à la poubelle\.$/);
  });

  it('a un texte pour chaque badge', () => {
    const badges = ETATS_BATTERIE.map(badgeEtat).filter((cle) => cle !== null);
    expect(badges.map((cle) => i18n.t(cle))).toEqual(['Gonflée : ne plus utiliser', 'Retirée']);
  });

  it('insère le nombre de batteries et de jours', () => {
    expect(i18n.t('bat.stockage.notif.une', { jours: 2 })).toMatch(
      /^1 batterie chargée depuis 2 jours : pense à la mettre en stockage/,
    );
    expect(i18n.t('bat.stockage.notif.plusieurs', { n: 4, jours: 3 })).toMatch(
      /^4 batteries chargées depuis 3 jours : pense à les mettre en stockage/,
    );
  });
});
