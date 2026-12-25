import { Champ, type PropsChamp } from './Champ';

/** Champ à chiffres avec son unité. */
export const ChampNumerique = (props: Omit<PropsChamp, 'numerique'>) => <Champ {...props} numerique />;
