import { badgeEtat } from '@/domaine/batteries/etats';
import { verifierNumero } from '@/domaine/batteries/numeros';
import { planifierRappels } from '@/domaine/batteries/rappels';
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
    expect(i18n.t('bat.etat.a_surveiller.aide')).toMatch(/^Par exemple : chauffe inhabituelle.*Si elle gonfle, même un peu, choisis « Gonflée »\.$/);
    expect(i18n.t('bat.etat.gonflee.alerte')).toMatch(/jamais à la poubelle\.$/);
  });

  it('a un texte pour chaque badge', () => {
    const badges = ETATS_BATTERIE.map(badgeEtat).filter((cle) => cle !== null);
    expect(badges.map((cle) => i18n.t(cle))).toEqual(['Gonflée : ne plus utiliser', 'Retirée']);
  });

  it('insère le numéro en double et le numéro libre', () => {
    const alerte = verifierNumero('B-01', [{ id: 'a', numero: 'B-01', etat: 'bonne' }]);
    expect(alerte && i18n.t(alerte.cle, alerte.valeurs)).toBe(
      'Tu as déjà une batterie B-01. Avec deux numéros identiques, tu risques de les confondre. Numéro libre : B-02.',
    );
  });

  it.each([
    ['bonne', 1, /^1 batterie chargée depuis 1 jour :/],
    ['bonne', 2, /^2 batteries chargées depuis 1 jour :/],
    ['gonflee', 1, /^1 batterie gonflée est encore notée chargée\./],
    ['gonflee', 2, /^2 batteries gonflées sont encore notées chargées\./],
  ] as const)('texte du rappel : %s × %s', (etat, n, texte) => {
    const [rappel] = planifierRappels({
      batteries: Array.from({ length: n }, (_, i) => ({
        id: `${i}`,
        etat,
        chargee_depuis: '2026-12-21T12:00:00Z',
      })),
      maintenant: new Date('2026-12-21T12:00:00Z'),
      joursAvantRappel: 1,
      fuseau: { versLocal: (ms) => ({ jour: Math.floor(ms / 864e5), heure_ms: ms % 864e5 }), versInstant: (l) => l.jour * 864e5 + l.heure_ms },
    });
    expect(rappel && i18n.t(rappel.cleCorps, rappel.valeurs)).toMatch(texte);
  });

  it.each([
    [1, 'illisible', /^1 batterie est notée chargée : pense à la mettre en stockage/],
    [3, '2030-01-01T12:00:00Z', /^3 batteries sont notées chargées : pense à les mettre en stockage/],
  ])('texte du rappel sans date fiable : %s × %s', (n, chargee_depuis, texte) => {
    const [rappel] = planifierRappels({
      batteries: Array.from({ length: n }, (_, i) => ({ id: `${i}`, etat: 'bonne' as const, chargee_depuis })),
      maintenant: new Date('2026-12-21T12:00:00Z'),
      joursAvantRappel: null,
      fuseau: { versLocal: (ms) => ({ jour: Math.floor(ms / 864e5), heure_ms: ms % 864e5 }), versInstant: (l) => l.jour * 864e5 + l.heure_ms },
    });
    const message = rappel && i18n.t(rappel.cleCorps, rappel.valeurs);
    expect(message).toMatch(texte);
    expect(message).not.toMatch(/\{\{|null|jour/);
  });

  it('insère le nombre de batteries et de jours', () => {
    expect(i18n.t('bat.stockage.notif.une', { jours: 2 })).toMatch(
      /^1 batterie chargée depuis 2 jours : pense à la mettre en stockage/,
    );
    expect(i18n.t('bat.stockage.notif.plusieurs', { n: 4, jours: 3 })).toMatch(
      /^4 batteries chargées depuis 3 jours : pense à les mettre en stockage/,
    );
  });

  // Sécurité (revue + QA) : toutes les compositions d'un parc de 3 batteries chargées.
  it('n’invite jamais à remettre en charge ou en stockage une batterie gonflée ou retirée', () => {
    const utc = { versLocal: (ms: number) => ({ jour: Math.floor(ms / 864e5), heure_ms: ms % 864e5 }), versInstant: (l: { jour: number; heure_ms: number }) => l.jour * 864e5 + l.heure_ms };
    for (const e1 of ETATS_BATTERIE) for (const e2 of ETATS_BATTERIE) for (const e3 of ETATS_BATTERIE) {
      const batteries = [e1, e2, e3].map((etat, i) => ({ id: `${i}`, etat, chargee_depuis: `2026-12-2${i}T12:00:00Z` }));
      const etats = new Map(batteries.map((b) => [b.id, b.etat]));
      const rappels = planifierRappels({ batteries, maintenant: new Date('2026-12-23T12:00:00Z'), joursAvantRappel: 1, fuseau: utc });
      expect(rappels.length > 0).toBe(batteries.some((b) => b.etat !== 'retiree'));
      for (const rappel of rappels) {
        const texte = `${i18n.t(rappel.cleTitre)} ${i18n.t(rappel.cleCorps, rappel.valeurs)}`;
        const etatsCites = rappel.batterieIds.map((id) => etats.get(id));
        expect(etatsCites).not.toContain('retiree');
        if (/stockage/i.test(texte)) expect(etatsCites).not.toContain('gonflee');
        else {
          expect(new Set(etatsCites)).toEqual(new Set(['gonflee']));
          expect(texte).toMatch(/pas sur le chargeur et ne vole plus avec/);
        }
        expect(texte).not.toMatch(/\{\{|\b1 jours|\b1 batteries|\b[2-9] batterie\b/);
      }
    }
  });
});
