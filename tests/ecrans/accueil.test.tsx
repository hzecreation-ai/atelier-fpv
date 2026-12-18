import '@/i18n';

import { render, screen } from '@testing-library/react-native';

import fr from '@/i18n/fr.json';

import Accueil from '../../app/index';

describe('page provisoire « Atelier FPV »', () => {
  it('affiche le titre et la mention provisoire tirés de fr.json', async () => {
    await render(<Accueil />);
    expect(screen.getByRole('header', { name: fr.accueil.titre })).toBeTruthy();
    expect(screen.getByText(fr.accueil.provisoire)).toBeTruthy();
  });
});
