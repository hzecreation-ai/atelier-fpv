import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { estVisible } from '@/fonctions';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { MenuBuild } from '@/ui/builds/MenuBuild';
import { dupliquerBuild, effacerSiVide, supprimerBuild } from '@/ui/builds/liste';
import { lienBuild, lienChoisir, lienChoisirCompare, lienDivers, lienGlossaire, lienResultats, lienValider, LISTE_BUILDS } from '@/ui/builds/navigation';
import { NomBuild } from '@/ui/builds/NomBuild';
import { NoteDoublon } from '@/ui/builds/NoteDoublon';
import { RangAjouterDivers, RangDivers, RangRole } from '@/ui/builds/RangRole';
import { ResumeBuild } from '@/ui/builds/ResumeBuild';
import { estIntegrable, rolesDuBuild } from '@/ui/builds/roles';
import { useBuild, useEcriture, useGestesBuild, type BuildOuvert } from '@/ui/builds/useBuild';
import { useEncoreOuvert } from '@/ui/builds/useFermer';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

/** Un build, pièce par pièce. Tout est enregistré à chaque geste : il n'y a pas de bouton pour cela. */
export default function Build() {
  const { t } = useTranslation();
  const router = useRouter();
  // Toujours la liste, telle qu'on l'a laissée ; le bouton du téléphone, lui, revient à une comparaison.
  const retourner = () => router.dismissTo(LISTE_BUILDS);
  // Lu à l'ouverture : les paramètres peuvent disparaître quand on revient d'un choix.
  const [nouveau] = useState(useLocalSearchParams<{ nouveau?: string }>().nouveau !== undefined);
  const { id, etat, nomDepart } = useBuild();
  /** Nom en cours de saisie. */
  const [saisieNom, setSaisieNom] = useState<string>();
  const nom = typeof etat === 'object' ? etat.ligneBuild.nom : undefined;
  useQuitter({ id, nom, saisieNom, nomSiNouveau: nouveau ? nomDepart : undefined });
  const retour = <BoutonNavigation icone="chevron-left" texte={t('cal.liste.titre')} onPress={retourner} />;
  return (
    <EcranBuild retour={retour}>
      {(ouvert) => (
        <Contenu {...ouvert} saisieNom={saisieNom} setSaisieNom={setSaisieNom} retour={retour} />
      )}
    </EcranBuild>
  );
}

interface Props extends BuildOuvert {
  saisieNom?: string;
  setSaisieNom: (saisie: string | undefined) => void;
  retour: ReactNode;
}

function Contenu({ ligneBuild, pret, saisieNom, setSaisieNom, retour }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const navigation = useNavigation();
  const encoreOuvert = useEncoreOuvert();
  const { relire } = useBuild();
  const { echec, ecrire } = useEcriture();
  const { retirer, direRetiree } = useGestesBuild();
  const { id, nom } = ligneBuild;

  const finirNom = () => {
    const choisi = saisieNom?.trim();
    // Un nom vidé reprend l'ancien.
    if (!choisi || choisi === nom) return setSaisieNom(undefined);
    void ecrire(async () => {
      await (await ouvrirDonnees()).builds.modifier(id, { nom: choisi });
      await relire();
      setSaisieNom(undefined);
    });
  };
  const dupliquer = () => {
    let copie = '';
    void ecrire(
      async () => {
        copie = await dupliquerBuild(id, t('build.nom_copie', { nom }));
      },
      // Parti ailleurs entre-temps : la copie est dans la liste, on reste où il est allé.
      () => navigation.isFocused() && router.replace(lienBuild(copie)),
    );
  };
  const supprimer = () =>
    void ecrire(
      () => supprimerBuild(id),
      // Même depuis un choix ouvert entre-temps : un simple retour ramènerait au build supprimé.
      () => {
        if (encoreOuvert()) router.dismissTo(LISTE_BUILDS);
      },
    );

  // Police agrandie : fixe, le résumé ne laisserait plus de place aux pièces. Il suit alors la liste.
  const resumeFixe = useWindowDimensions().fontScale < POLICE_AGRANDIE;
  const resume = <ResumeBuild pret={pret} onVoir={() => router.navigate(lienResultats(id))} />;

  const divers = pret.lignes.filter(({ ligne }) => ligne.role === 'divers');
  const roles = rolesDuBuild(pret);
  /** Pas de filet sous une note : elle sépare déjà. */
  const apresNote = (index: number) => {
    const avant = roles[index - 1];
    return avant?.etat === 'posee' && avant.hote !== undefined;
  };
  return (
    <Ecran
      sansOnglets
      retour={retour}
      action={
        <MenuBuild
          nom={nom}
          onRenommer={() => setSaisieNom(nom)}
          onDupliquer={dupliquer}
          onComparer={() => router.navigate(lienChoisirCompare(id))}
          onValider={estVisible('atelier') ? () => router.navigate(lienValider(id)) : undefined}
          onSupprimer={supprimer}
        />
      }
      pied={
        echec || resumeFixe ? (
          <View style={styles.pied}>
            {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
            {resumeFixe && resume}
          </View>
        ) : undefined
      }
    >
      <View style={styles.contenu}>
        <NomBuild nom={nom} saisie={saisieNom} onChangeSaisie={setSaisieNom} onFinSaisie={finirNom} />
        <View>
          {roles.map((etat, index) => (
            <Fragment key={etat.role}>
              <RangRole
                etat={etat}
                filet={index > 0 && !apresNote(index)}
                onPress={() => router.navigate(lienChoisir(id, etat.role))}
              />
              {etat.etat === 'posee' && etat.hote !== undefined && estIntegrable(etat.role) && (
                <NoteDoublon
                  role={etat.role}
                  hote={etat.hote}
                  piece={etat.prete.piece.nom}
                  onRetirer={() =>
                    void ecrire(async () => {
                      await retirer(etat.ligne);
                      direRetiree(etat.ligne);
                    })
                  }
                />
              )}
            </Fragment>
          ))}
          {divers.map(({ ligne }, index) => (
            <RangDivers
              key={ligne.id}
              ligne={ligne}
              filet={index > 0 || !apresNote(roles.length)}
              onPress={() => router.navigate(lienDivers(id, ligne.id))}
            />
          ))}
          <RangAjouterDivers
            premier={divers.length === 0}
            filet={divers.length > 0 || !apresNote(roles.length)}
            onPress={() => router.navigate(lienDivers(id))}
          />
        </View>
        {/* Pas `push` : deux appuis rapides ouvriraient deux pages. */}
        <Lien bouton petit texte={t('glossaire.lien')} onPress={() => router.navigate(lienGlossaire(id))} />
      </View>
      {!resumeFixe && resume}
    </Ecran>
  );
}

interface Depart {
  id: string;
  /** Nom enregistré ; absent si le build n'est pas lu. */
  nom?: string;
  saisieNom?: string;
  /** Nom provisoire d'un build créé pendant cette visite. */
  nomSiNouveau?: string;
}

async function quitter({ id, nom, saisieNom, nomSiNouveau }: Depart) {
  const choisi = saisieNom?.trim();
  const renomme = choisi && nom !== undefined && choisi !== nom ? choisi : undefined;
  if (renomme !== undefined) await (await ouvrirDonnees()).builds.modifier(id, { nom: renomme });
  else if (nomSiNouveau !== undefined) await effacerSiVide(id, nomSiNouveau);
}

/**
 * En quittant le build : garde un nom en cours de saisie, sinon efface le build s'il vient d'être créé et que
 * rien n'y a été mis. L'écran disparaît avant que la liste ne se relise : elle attend cette transaction.
 */
function useQuitter(depart: Depart) {
  const dernier = useRef(depart);
  useEffect(() => {
    dernier.current = depart;
  });
  useEffect(
    () => () => {
      quitter(dernier.current).catch(() => {}); // plus d'écran où le dire ; la liste efface aussi les builds vides
    },
    [],
  );
}

const styles = StyleSheet.create({
  contenu: { gap: ESPACES.esp2 },
  pied: { gap: ESPACES.esp2 },
});
