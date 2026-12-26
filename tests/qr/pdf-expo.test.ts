/** Création, partage et impression du PDF (ticket 025), sur le système de fichiers en mémoire d'`expo-file-system`. */
import { File, Paths } from 'expo-file-system';
import { printAsync, printToFileAsync } from 'expo-print';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

import { creerPdf, imprimerPdf, partagerPdf } from '@/qr/pdfExpo';

jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(async () => undefined), isAvailableAsync: jest.fn(async () => true) }));
jest.mock('expo-print', () => ({ printAsync: jest.fn(async () => undefined), printToFileAsync: jest.fn() }));

let numero = 0;
beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(printToFileAsync).mockImplementation(async ({ html } = {}) => {
    const fichier = new File(Paths.cache, `${(numero += 1)}.pdf`);
    await fichier.write(`PDF ${html}`);
    return { uri: fichier.uri, numberOfPages: 1 };
  });
});

it('crée une page A4 sans marge, à l’échelle, sous un nom lisible ; ne partage rien', async () => {
  const uri = await creerPdf('un');
  expect(printToFileAsync).toHaveBeenCalledWith({ html: 'un', width: 595, height: 842, margins: { top: 0, right: 0, bottom: 0, left: 0 }, textZoom: 100 });
  expect(uri.startsWith(Paths.cache.uri)).toBe(true);
  expect(uri).toMatch(/\/atelier-fpv-qr-codes\.pdf$/);
  expect(await new File(uri).text()).toBe('PDF un');
  expect(shareAsync).not.toHaveBeenCalled();
  expect(printAsync).not.toHaveBeenCalled();
});

it('même planche : même fichier, sans le recréer ; une autre le remplace ; vidé par le téléphone, il est refait', async () => {
  const uri = await creerPdf('deux');
  await creerPdf('deux');
  expect(printToFileAsync).toHaveBeenCalledTimes(1);
  expect(await new File(await creerPdf('trois')).text()).toBe('PDF trois');
  new File(uri).delete();
  expect(await new File(await creerPdf('trois')).text()).toBe('PDF trois');
  expect(printToFileAsync).toHaveBeenCalledTimes(3);
});

it('partage le PDF ; partage indisponible : une erreur', async () => {
  await partagerPdf('file:///p.pdf');
  expect(shareAsync).toHaveBeenCalledWith('file:///p.pdf', { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  jest.mocked(isAvailableAsync).mockResolvedValueOnce(false);
  await expect(partagerPdf('file:///p.pdf')).rejects.toThrow();
});

it('impression refermée sur iPhone : pas une erreur ; une vraie panne en est une', async () => {
  jest.mocked(printAsync).mockRejectedValueOnce(Object.assign(new Error('Printing did not complete'), { code: 'ERR_PRINT_INCOMPLETE' }));
  await expect(imprimerPdf('file:///p.pdf')).resolves.toBeUndefined();
  expect(printAsync).toHaveBeenCalledWith({ uri: 'file:///p.pdf' });
  jest.mocked(printAsync).mockRejectedValueOnce(new Error('panne'));
  await expect(imprimerPdf('file:///p.pdf')).rejects.toThrow('panne');
});
