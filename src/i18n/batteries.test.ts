import { badgeEtat } from '@/domaine/batteries/etats';
import { verifierNumero } from '@/domaine/batteries/numeros';
import { planifierRappels } from '@/domaine/batteries/rappels';
import { ETATS_BATTERIE } from '@/domaine/modele/batterie';

import { enEspacesSimples } from '../../tests/jeux/textes';
import { i18n } from './index';

/** Texte affiché, comparé mot pour mot : les insécables ont leur test (`insecables.test.ts`). */
const lire = ((...args: Parameters<typeof i18n.t>) => enEspacesSimples(String(i18n.t(...args)))) as typeof i18n.t;

describe('textes des batteries (besoins §6.6)', () => {
  it.each([
    ['bonne', 'Bonne'],
    ['a_surveiller', 'À surveiller'],
    ['gonflee', 'Gonflée'],
    ['retiree', 'Retirée'],
  ] as const)('libellé de l’état %s', (etat, texte) => {
    expect(lire(`bat.etat.${etat}`)).toBe(texte);
  });

  it('trouve les textes dont la clé prolonge celle d’un libellé', () => {
    expect(lire('bat.etat.gonflee.badge')).toBe('Gonflée : ne plus utiliser');
    expect(lire('bat.etat.a_surveiller.aide')).toMatch(/^Par exemple : chauffe inhabituelle.*Si elle gonfle, même un peu, choisis « Gonflée »\.$/);
    expect(lire('bat.etat.gonflee.alerte')).toMatch(/jamais à la poubelle\.$/);
  });

  it('a un texte pour chaque badge', () => {
    const badges = ETATS_BATTERIE.map(badgeEtat).filter((cle) => cle !== null);
    expect(badges.map((cle) => lire(cle))).toEqual(['Gonflée : ne plus utiliser', 'Retirée']);
  });

  it('insère le numéro en double et le numéro libre', () => {
    const alerte = verifierNumero('B-01', [{ id: 'a', numero: 'B-01', etat: 'bonne' }]);
    expect(alerte && lire(alerte.cle, alerte.valeurs)).toBe(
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
    expect(rappel && lire(rappel.cleCorps, rappel.valeurs)).toMatch(texte);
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
    const message = rappel && lire(rappel.cleCorps, rappel.valeurs);
    expect(message).toMatch(texte);
    expect(message).not.toMatch(/\{\{|null|jour/);
  });

  it('insère le nombre de batteries et de jours', () => {
    expect(lire('bat.stockage.notif.une', { jours: 2 })).toMatch(
      /^1 batterie chargée depuis 2 jours : pense à la mettre en stockage/,
    );
    expect(lire('bat.stockage.notif.plusieurs', { n: 4, jours: 3 })).toMatch(
      /^4 batteries chargées depuis 3 jours : pense à les mettre en stockage/,
    );
  });

  // Sécurité (D37) : une batterie a pu gonfler sans que le pilote l'ait vu, ou un ancien rappel rester dans le téléphone.
  it.each([
    ['une', "pense à la mettre en stockage si elle n'est pas gonflée (environ 3,8 V"],
    ['une_un_jour', "pense à la mettre en stockage si elle n'est pas gonflée (environ 3,8 V"],
    ['une_sans_date', "pense à la mettre en stockage si elle n'est pas gonflée (environ 3,8 V"],
    ['plusieurs', "pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V"],
    ['plusieurs_un_jour', "pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V"],
    ['plusieurs_sans_date', "pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V"],
  ] as const)('rappel de stockage « %s » : l’avertissement passe avant la tension, et le texte tient déplié', (cle, texte) => {
    const lu = lire(`bat.stockage.notif.${cle}`, { n: 99, jours: 60 });
    expect(lu).toContain(texte);
    // Le plus long texte déjà accepté dans une notification.
    expect(lu.length).toBeLessThan(lire('bat.gonflee.notif.une').length);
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
        const texte = `${lire(rappel.cleTitre)} ${lire(rappel.cleCorps, rappel.valeurs)}`;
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
