import { useTranslation } from 'react-i18next';

import type { PoidsTotal } from '@/domaine/calcul/poids';
import type { PrixTotal } from '@/domaine/calcul/prix';
import type { DonneeManquante } from '@/domaine/modele/estimation';

import { BlocTotal, nombreSansPrix } from '../builds/BlocTotal';
import { ListeManques } from '../builds/Manques';
import { Texte } from '../composants/Texte';
import { formaterGrammes, formaterPrix, insecable } from '../nombres';

/** « Non compté : récepteur » ; rien si tout est compté. */
export function NonComptes({ roles }: { roles: PoidsTotal['rolesNonComptes'] }) {
  const { t } = useTranslation();
  if (roles.length === 0) return null;
  const noms = roles.map((role) => t(`cal.role.${role}`)).join(', ');
  return (
    <Texte variante="petit" couleur="texte2">
      {t('quad.poids.non_comptes', { count: roles.length, roles: noms })}
    </Texte>
  );
}

interface PropsPoids {
  /** Absent : une pièce est illisible, un avis le dit déjà. */
  poids?: PoidsTotal;
  detail?: string;
  /** Ce qui manque ; par défaut, tout. */
  manques?: readonly DonneeManquante[];
}

export function PoidsSansBatterie({ poids, detail, manques = poids?.sansBatterie.manquants ?? [] }: PropsPoids) {
  const { t } = useTranslation();
  const titre = t('quad.poids.titre');
  if (poids?.sansBatterie.valeur === undefined) {
    return (
      <BlocTotal titre={titre} detail={detail}>
        <ListeManques titre manques={manques} />
      </BlocTotal>
    );
  }
  return (
    <BlocTotal
      titre={titre}
      detail={detail}
      valeur={formaterGrammes(poids.sansBatterie.valeur)}
      qualite={t(`cal.qualite.${poids.sansBatterie.qualite}`)}
    >
      <NonComptes roles={poids.rolesNonComptes} />
    </BlocTotal>
  );
}

/** Avec la batterie prévue ; ce qui manque déjà au poids sans batterie n'est pas répété. */
export function PoidsAvecBatterie({ poids }: { poids?: PoidsTotal }) {
  const { t } = useTranslation();
  const titre = t('quad.poids.calcule_avec');
  if (poids?.avecBatterie.valeur === undefined) {
    return (
      <BlocTotal titre={titre}>
        <ListeManques titre manques={(poids?.avecBatterie.manquants ?? []).filter(({ role }) => role === 'batterie')} />
      </BlocTotal>
    );
  }
  return (
    <BlocTotal
      titre={titre}
      valeur={formaterGrammes(poids.avecBatterie.valeur)}
      qualite={t(`cal.qualite.${poids.avecBatterie.qualite}`)}
    />
  );
}

/** Somme des pièces montées. `prix` absent : une pièce est illisible, un total partiel serait trompeur. */
export function PrixPieces({ prix }: { prix?: PrixTotal }) {
  const { t } = useTranslation();
  const titre = t('quad.prix.titre');
  if (prix?.valeur === undefined) {
    return (
      <BlocTotal titre={titre}>
        {prix && (
          <Texte variante="petit" couleur="texte2">
            {t('quad.prix.manquant')}
          </Texte>
        )}
      </BlocTotal>
    );
  }
  return (
    <BlocTotal
      titre={titre}
      detail={prix.incomplet ? insecable(t('cal.prix.sans_prix', { count: nombreSansPrix(prix) })) : undefined}
      valeur={formaterPrix(prix.valeur)}
    />
  );
}
