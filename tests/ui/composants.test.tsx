import '@/i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Dimensions } from 'react-native';

import { Bouton } from '@/ui/composants/Bouton';
import { ChampNumerique } from '@/ui/composants/ChampNumerique';
import { ControleSegmente } from '@/ui/composants/ControleSegmente';
import { Groupe } from '@/ui/composants/Groupe';
import { Lien } from '@/ui/composants/Lien';
import { Ligne, LigneChoix } from '@/ui/composants/Ligne';
import { ETATS, MentionChargee, MentionEtat, type Etat } from '@/ui/composants/MentionEtat';
import { JETONS, ThemeAtelier } from '@/ui/theme';

import { styleDe } from './lancer-appli';

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {} },
}));

const afficher = (element: ReactElement) => render(element, { wrapper: ThemeAtelier });
const rien = () => {};
const { couleurs } = JETONS.nuit;

/** Icônes présentes, y compris celles que le lecteur d'écran ignore. */
const icones = () =>
  screen.getAllByText(/^[\u{F0000}-\u{FFFFD}]$/u, { includeHiddenElements: true });

const MOTS: Record<Etat, string> = {
  controle_rouge: 'Bloquant probable',
  controle_orange: 'À vérifier',
  controle_non_verifie: 'Non vérifié',
  controle_ok: 'OK',
  batterie_bonne: 'Bonne',
  batterie_a_surveiller: 'À surveiller',
  batterie_gonflee: 'Gonflée : ne plus utiliser',
  batterie_retiree: 'Retirée',
};

describe('mention d’état', () => {
  it.each(Object.keys(ETATS) as Etat[])('%s : icône ignorée du lecteur d’écran, et mot', async (etat) => {
    await afficher(<MentionEtat etat={etat} />);
    expect(screen.getByText(MOTS[etat])).toBeTruthy();
    expect(icones()).toHaveLength(1);
    expect(icones()[0]).not.toBeVisible();
    expect(screen.queryByText(/^[\u{F0000}-\u{FFFFD}]$/u)).toBeNull();
  });

  it('chaque état a sa propre icône', () => {
    const noms = Object.values(ETATS).map(({ icone }) => icone);
    expect(new Set(noms).size).toBe(noms.length);
  });

  it('fond plein pour gonflée et retirée seulement', () => {
    const pleins = Object.entries(ETATS).filter(([, etat]) => 'plein' in etat);
    expect(pleins.map(([nom]) => nom)).toEqual(['batterie_gonflee', 'batterie_retiree']);
  });

  it.each([
    [1, 'Chargée depuis 1 jour'],
    [3, 'Chargée depuis 3 jours'],
  ])('chargée depuis %i jour(s)', async (jours, texte) => {
    await afficher(<MentionChargee jours={jours} />);
    expect(screen.getByText(texte)).toBeTruthy();
    expect(icones()).toHaveLength(1);
  });
});

describe('boutons', () => {
  it('désactivé : raison écrite dessous, annoncé désactivé, sans effet', async () => {
    const onPress = jest.fn();
    await afficher(<Bouton texte="Marquer" raisonDesactive="Batterie gonflée" onPress={onPress} />);
    const bouton = screen.getByRole('button', { name: 'Marquer' });
    expect(bouton).toBeDisabled();
    expect(screen.getByText('Batterie gonflée')).toBeTruthy();
    expect(styleDe(bouton).backgroundColor).toBe(couleurs.surface2);
    await fireEvent.press(bouton);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('principal, secondaire et « +1 cycle » : hauteurs minimales', async () => {
    await afficher(
      <>
        <Bouton texte="Principal" onPress={rien} />
        <Bouton texte="Secondaire" variante="secondaire" onPress={rien} />
        <Bouton texte="Cycle" variante="cycle" onPress={rien} />
        <Lien texte="Lien" onPress={rien} />
      </>,
    );
    const hauteur = (role: 'button' | 'link', name: string) => styleDe(screen.getByRole(role, { name })).minHeight;
    expect(hauteur('button', 'Principal')).toBeGreaterThanOrEqual(56);
    expect(hauteur('button', 'Secondaire')).toBeGreaterThanOrEqual(56);
    expect(hauteur('button', 'Cycle')).toBeGreaterThanOrEqual(112);
    expect(hauteur('link', 'Lien')).toBeGreaterThanOrEqual(48);
  });
});

describe('lignes et contrôle segmenté', () => {
  it('ligne tactile et ligne de choix : 56 au moins ; le choix actif porte une coche', async () => {
    await afficher(
      <>
        <Ligne libelle="Poids" valeur="650 g" onPress={rien} />
        <LigneChoix libelle="Nuit" choisie onPress={rien} />
        <LigneChoix libelle="Terrain" choisie={false} onPress={rien} />
      </>,
    );
    expect(styleDe(screen.getByRole('button', { name: 'Poids, 650 g' })).minHeight).toBeGreaterThanOrEqual(56);
    for (const choix of screen.getAllByRole('radio')) expect(styleDe(choix).minHeight).toBeGreaterThanOrEqual(56);
    expect(screen.getByRole('radio', { name: 'Nuit' })).toBeChecked();
    expect(icones()).toHaveLength(2); // chevron de la première ligne, coche de « Nuit »
  });

  it('segments : 48 au moins, un seul actif, appui transmis', async () => {
    const onChangeValeur = jest.fn();
    const choix = [
      { valeur: 'a', texte: 'Calme' },
      { valeur: 'b', texte: 'Course' },
    ] as const;
    await afficher(<ControleSegmente choix={choix} valeur="a" onChangeValeur={onChangeValeur} />);
    for (const segment of screen.getAllByRole('radio')) expect(styleDe(segment).minHeight).toBeGreaterThanOrEqual(48);
    expect(screen.getByRole('radio', { name: 'Calme' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Course' })).not.toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Course' }));
    expect(onChangeValeur).toHaveBeenCalledWith('b');
  });
});

describe('police agrandie et petit écran', () => {
  const origine = { window: Dimensions.get('window'), screen: Dimensions.get('screen') };
  const ecran = (width: number, fontScale: number) =>
    Dimensions.set({ ...origine, window: { width, height: 800, scale: 3, fontScale } });
  afterEach(async () => {
    await screen.unmount();
    Dimensions.set(origine);
  });

  it.each([
    [1, 'row'],
    [1.3, 'column'],
    [2, 'column'],
  ])('police × %d : segments et valeurs en « %s »', async (fontScale, sens) => {
    ecran(400, fontScale);
    await afficher(
      <>
        <ControleSegmente choix={[{ valeur: 'a', texte: 'Calme' }]} valeur="a" onChangeValeur={rien} />
        <Ligne libelle="Poids" valeur="650 g" />
      </>,
    );
    expect(styleDe(screen.getByRole('radio', { name: 'Calme' }).parent!).flexDirection).toBe(sens);
    expect(styleDe(screen.getByText('Poids').parent!).flexDirection).toBe(sens);
  });

  it.each([
    [345, 16],
    [346, 20],
  ])('groupe sur un écran de %i : marge intérieure de %i', async (width, marge) => {
    ecran(width, 1);
    await afficher(
      <Groupe>
        <Ligne libelle="Poids" />
      </Groupe>,
    );
    expect(styleDe(screen.getByText('Poids').parent!.parent!.parent!).padding).toBe(marge);
  });
});

describe('champ numérique', () => {
  const champ = (props: { erreur?: string; onChangeValeur?: (v: string) => void }) => (
    <ChampNumerique libelle="Tension" unite="V" valeur="3,7" onChangeValeur={rien} {...props} />
  );
  const boite = () => styleDe(screen.getByLabelText('Tension, V').parent!);

  it('clavier décimal, 56 au moins, texte transmis tel que saisi', async () => {
    const onChangeValeur = jest.fn();
    await afficher(champ({ onChangeValeur }));
    const saisie = screen.getByLabelText('Tension, V');
    expect(saisie.props.keyboardType).toBe('decimal-pad');
    expect(boite().minHeight).toBeGreaterThanOrEqual(56);
    await fireEvent.changeText(saisie, '3.8');
    expect(onChangeValeur).toHaveBeenCalledWith('3.8');
  });

  it('contour : accent pendant la saisie, rouge avec icône et message en cas d’erreur', async () => {
    const { rerender } = await afficher(champ({}));
    expect(boite()).toMatchObject({ borderWidth: 1, borderColor: couleurs.bordure });
    await fireEvent(screen.getByLabelText('Tension, V'), 'focus');
    expect(boite()).toMatchObject({ borderWidth: 2, borderColor: couleurs.accent });
    await rerender(champ({ erreur: 'Valeur trop haute' }));
    expect(boite()).toMatchObject({ borderWidth: 2, borderColor: couleurs.rouge });
    expect(screen.getByText('Valeur trop haute')).toBeTruthy();
    expect(icones()).toHaveLength(1);
  });
});

