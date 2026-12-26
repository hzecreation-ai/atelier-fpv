import { couperQuestion } from './question';

it.each([
  ['B-03 est notée gonflée. Une batterie abîmée. Fin.', 'B-03', 'B-03 est notée gonflée.', 'Une batterie abîmée. Fin.'],
  ['Supprimer la batterie B-03\u00a0? C’est définitif.', 'B-03', 'Supprimer la batterie B-03\u00a0?', 'C’est définitif.'],
  ['Lot n. 3 ? est notée gonflée. Suite.', 'Lot n. 3 ?', 'Lot n. 3 ? est notée gonflée.', 'Suite.'],
  ['Une seule phrase.', 'B-03', 'Une seule phrase.', undefined],
])('%s', (texte, numero, question, detail) => {
  expect(couperQuestion(texte, numero)).toEqual(detail === undefined ? { question } : { question, detail });
});
