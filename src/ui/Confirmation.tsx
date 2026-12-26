import { useFocusEffect, usePathname, useSegments } from 'expo-router';
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DELAI_DOUBLE_APPUI_MS } from '@/domaine/parametres';
import { ESPACES, HAUTEURS, MARGE_ECRAN, POLICE_AGRANDIE, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Texte } from './composants/Texte';
import { sansLiant } from './textes';

const DUREE_MS = 6000;
/** Un geste ouvre souvent un autre écran juste après : ce changement-là ne ferme pas la confirmation. */
const DELAI_NAVIGATION_MS = 1000;

/** Place d'un bouton d'une ligne et de ses marges, gardée même sans bouton fixe. */
const PIED_MIN = ESPACES.esp3 + HAUTEURS.commande + ESPACES.esp4;

type Annulation = () => Promise<void>;
interface Options {
  /** Lecture du bouton, si « Annuler » seul se confond avec un autre bouton de l'écran. */
  lecture?: string;
  /** Reste ses 6 s même si l'écran change : le pilote peut l'avoir quitté en croyant annuler. */
  resteEnQuittant?: boolean;
  /** Une fois la confirmation disparue, avec ou sans appui sur « Annuler ». */
  onDisparue?: () => void;
  /**
   * Adresse d'un écran où elle se pose **sur** le bouton fixe en police agrandie, pour laisser libre ce qui est
   * au-dessus (BUG-033). Seulement si ce bouton fixe n'ouvre jamais de confirmation : « Annuler » y vient.
   */
  surPied?: string;
  /** Affiché à la place du texte en police agrandie. Le texte entier reste lu et annoncé. */
  court?: string;
}
interface Message extends Options {
  texte: string;
  annuler?: Annulation;
  ouvertLe: number;
}
/** `attente` : message moins pressé, dit après celui-ci pour ne pas lui prendre son « Annuler ». */
interface Affiche {
  message: Message | null;
  attente?: string;
}
type Confirmer = (texte: string, annuler?: Annulation, options?: Options) => void;

const Contexte = createContext<Confirmer>(() => {});

/**
 * `confirmer(texte, annuler)` : dit ce qui vient d'être fait pendant 6 s, avec « Annuler » si c'est possible (identite.md §3.5).
 * « Annuler » ne répond pas pendant la première seconde, sur tous les écrans.
 */
export const useConfirmation = () => use(Contexte);

const ContexteSignal = createContext<(texte: string) => void>(() => {});

/** `signaler(texte)` : ce qui n'a pas marché après coup. Attend la fin de la confirmation affichée. */
export const useSignaler = () => use(ContexteSignal);

type Retirer = (texte?: string) => void;
const ContexteRetrait = createContext<Retirer>(() => {});

/**
 * `retirer(texte)` : retire ce qui a été signalé, affiché ou en attente ; l'écran le dit désormais lui-même.
 * `retirer()` : retire tout message sans « Annuler », il cacherait une consigne de sécurité. Avec « Annuler », il finit
 * ses 6 s : le geste ne pourrait plus être défait.
 */
export const useRetirerSignal = () => use(ContexteRetrait);

/** `hauteur` absente : ce pied n'est plus à l'écran. */
type DeclarerPied = (pied: object, hauteur?: number) => void;
const ContextePied = createContext<DeclarerPied>(() => {});

/**
 * Hauteur du bouton fixe d'un écran : il peut tenir sur deux lignes, la confirmation se pose au-dessus. Rend la
 * fonction à appeler quand il est mesuré. Elle ne vaut que si l'écran est au premier plan, et elle est redonnée quand
 * il y revient : il est resté monté sous l'autre, sa taille n'est pas mesurée de nouveau.
 */
export function useDeclarerPied(): (hauteur: number) => void {
  const declarer = use(ContextePied);
  const [pied] = useState(() => ({}));
  const hauteur = useRef<number>(undefined);
  const devant = useRef(false);
  useFocusEffect(
    useCallback(() => {
      devant.current = true;
      declarer(pied, hauteur.current);
      return () => {
        devant.current = false;
        declarer(pied);
      };
    }, [declarer, pied]),
  );
  return useCallback(
    (mesuree) => {
      hauteur.current = mesuree;
      if (devant.current) declarer(pied, mesuree);
    },
    [declarer, pied],
  );
}

const simple = (texte: string): Message => ({ texte, ouvertLe: Date.now() });
const suivant = ({ attente }: Affiche): Affiche => ({ message: attente === undefined ? null : simple(attente) });

/** À placer autour de la navigation : la confirmation survit au changement d'écran. */
export function FournisseurConfirmation({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [{ message }, setAffiche] = useState<Affiche>({ message: null });
  // Par pied : celui d'un écran qui se ferme n'efface pas celui de l'écran qui revient.
  const [pieds, setPieds] = useState<ReadonlyMap<object, number>>(new Map());
  const confirmer = useCallback<Confirmer>((texte, annuler, options) => {
    setAffiche(({ attente }) => ({ message: { ...options, texte, annuler, ouvertLe: Date.now() }, attente }));
  }, []);
  const signaler = useCallback((texte: string) => {
    setAffiche((affiche) => {
      if (affiche.message === null) return { message: simple(texte) };
      return affiche.message.texte === texte ? affiche : { ...affiche, attente: texte };
    });
  }, []);

  const retirer = useCallback<Retirer>((texte) => {
    setAffiche(({ message, attente }) => {
      const vise = (affiche?: string, annuler?: Annulation) => (texte === undefined ? !annuler : affiche === texte);
      const reste: Affiche = { message, attente: vise(attente) ? undefined : attente };
      return message && vise(message.texte, message.annuler) ? suivant(reste) : reste;
    });
  }, []);

  const declarerPied = useCallback<DeclarerPied>((pied, hauteur) => {
    setPieds((avant) => {
      if (avant.get(pied) === hauteur) return avant;
      const apres = new Map(avant);
      if (hauteur === undefined) apres.delete(pied);
      else apres.set(pied, hauteur);
      return apres;
    });
  }, []);

  const annuler = async (operation: Annulation) => {
    setAffiche(({ attente }) => ({ message: null, attente })); // un seul appui
    try {
      await operation();
    } catch {
      confirmer(t('commun.erreur_enregistrement'));
    }
    // L'opération n'a rien confirmé : place à ce qui attendait.
    setAffiche((affiche) => (affiche.message === null ? suivant(affiche) : affiche));
  };

  return (
    <Contexte value={confirmer}>
      <View style={styles.tout}>
        <ContexteSignal value={signaler}>
          <ContexteRetrait value={retirer}>
            <ContextePied value={declarerPied}>{children}</ContextePied>
          </ContexteRetrait>
        </ContexteSignal>
        {message && (
          <Bandeau
            key={message.ouvertLe}
            message={message}
            hauteurPied={Math.max(0, ...pieds.values())}
            onAnnuler={annuler}
            onFermer={() => setAffiche(suivant)}
          />
        )}
      </View>
    </Contexte>
  );
}

interface PropsBandeau {
  message: Message;
  hauteurPied: number;
  onAnnuler: (operation: Annulation) => void;
  onFermer: () => void;
}

function Bandeau({ message, hauteurPied, onAnnuler, onFermer }: PropsBandeau) {
  const { t } = useTranslation();
  const { texte, annuler, ouvertLe, resteEnQuittant = false, onDisparue } = message;
  const bandeau = useStyles(STYLES);
  const { bottom } = useSafeAreaInsets();
  const avecOnglets = useSegments()[0] === '(onglets)';
  const adresse = usePathname();
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const [lecteur, setLecteur] = useState(false);
  const adresseDepart = useRef(adresse);
  /** Message déjà annulé : un second appui peut arriver avant que le bandeau disparaisse. */
  const annule = useRef<Message>(undefined);
  const fermer = useRef(onFermer);
  useEffect(() => {
    fermer.current = onFermer;
  });

  // Avec un lecteur d'écran, il reste jusqu'à l'action suivante : 6 s ne suffisent pas pour l'atteindre.
  useEffect(() => {
    let minuterie: ReturnType<typeof setTimeout> | undefined;
    let actif = true;
    const compter = () => {
      if (actif) minuterie = setTimeout(() => fermer.current(), DUREE_MS);
    };
    AccessibilityInfo.isScreenReaderEnabled().then((lu) => {
      if (!lu) return compter();
      if (actif) setLecteur(true);
      AccessibilityInfo.announceForAccessibility(sansLiant(texte));
    }, compter);
    return () => {
      actif = false;
      clearTimeout(minuterie);
    };
  }, [texte]);
  useEffect(() => () => onDisparue?.(), [onDisparue]);
  useEffect(() => {
    if (adresse === adresseDepart.current) return;
    adresseDepart.current = adresse;
    if (Date.now() - ouvertLe > (resteEnQuittant ? DUREE_MS : DELAI_NAVIGATION_MS)) fermer.current();
  }, [adresse, ouvertLe, resteEnQuittant]);

  const surPied = agrandie && message.surPied === adresse;
  // Au-dessus des onglets, ou du bouton fixe en bas d'un écran plein.
  const dessous = avecOnglets ? HAUTEURS.onglets + ESPACES.esp3 : Math.max(PIED_MIN, hauteurPied);
  return (
    <View style={[bandeau.bande, { bottom: bottom + (surPied ? ESPACES.esp2 : dessous) }]}>
      <Texte
        fort
        couleur="fond"
        accessibilityLiveRegion="polite"
        accessibilityLabel={sansLiant(texte)}
        // Avec un lecteur d'écran, il ne part pas seul : il cacherait le bouton fixe sans fin.
        {...(lecteur && {
          accessibilityRole: 'button',
          accessibilityHint: t('commun.confirmation.fermer.a11y'),
          onPress: onFermer,
        })}
        style={[bandeau.texte, lecteur && bandeau.texteBouton]}
      >
        {agrandie && message.court !== undefined ? message.court : texte}
      </Texte>
      {annuler && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={message.lecture ?? t('commun.annuler')}
          onPress={() => {
            // Le bandeau s'ouvre parfois sous le doigt : un double appui annulerait ce qui vient d'être fait.
            // Valeur absolue : l'heure du téléphone a pu reculer.
            if (Math.abs(Date.now() - ouvertLe) < DELAI_DOUBLE_APPUI_MS || annule.current === message) return;
            annule.current = message;
            onAnnuler(annuler);
          }}
          style={bandeau.annuler}
        >
          <Texte fort couleur="fond" style={bandeau.souligne}>
            {t('commun.annuler')}
          </Texte>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ tout: { flex: 1 } });

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    bande: {
      position: 'absolute',
      left: MARGE_ECRAN,
      right: MARGE_ECRAN,
      minHeight: HAUTEURS.commande,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      // Sans « Annuler », le texte seul est moins haut que la bande.
      alignContent: 'center',
      justifyContent: 'space-between',
      padding: ESPACES.esp1,
      paddingLeft: ESPACES.esp4,
      backgroundColor: couleurs.texte,
      borderRadius: RAYONS.commande,
    },
    // Avec la marge de la bande, autant à droite qu'à gauche.
    texte: { flexShrink: 1, marginRight: ESPACES.esp3, paddingVertical: ESPACES.esp2 },
    /** 48 de haut sur une ligne. */
    texteBouton: { paddingVertical: ESPACES.esp3 },
    annuler: {
      minWidth: HAUTEURS.zoneTactile * 2,
      // À droite, même seul sur sa ligne ; le mot agrandi ne touche pas le bord.
      marginLeft: 'auto',
      paddingHorizontal: ESPACES.esp3,
      minHeight: HAUTEURS.zoneTactile,
      alignItems: 'center',
      justifyContent: 'center',
    },
    souligne: { textDecorationLine: 'underline' },
  }),
);
