/**
 * @jest-environment node
 *
 * BUG-001 : la sauvegarde automatique d'Android doit rester coupée (`docs/besoins.md` §3,
 * principe 5). On lit la configuration calculée par Expo, plugins compris, et non `app.json` :
 * `--type introspect` donne aussi le manifeste Android, sans créer de dossier natif.
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { execFileSync } = require('child_process') as {
  execFileSync(commande: string, arguments_: string[], options: object): string;
};

type ConfigurationCalculee = {
  android?: { allowBackup?: boolean };
  _internal: {
    modResults: { android: { manifest: { manifest: { application: { $: Record<string, string> }[] } } } };
  };
};

let configuration: ConfigurationCalculee;

// Délai propre : lancer la commande d'Expo prend quelques secondes sur un poste chargé.
beforeAll(() => {
  const sortie = execFileSync(
    process.execPath,
    [`${process.cwd()}/node_modules/expo/bin/cli`, 'config', '--json', '--type', 'introspect'],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      maxBuffer: 50_000_000,
      // Jest ne peut pas interrompre un appel synchrone : la commande a son propre délai.
      timeout: 50_000,
      // Sans cela, la commande envoie des statistiques d'usage à Expo à chaque passage des tests.
      env: { ...process.env, EXPO_NO_TELEMETRY: '1' },
    },
  );
  configuration = JSON.parse(sortie);
}, 60_000);

it('la configuration calculée coupe la sauvegarde automatique', () => {
  expect(configuration.android?.allowBackup).toBe(false);
});

it('le manifeste Android calculé porte android:allowBackup="false"', () => {
  const [application] = configuration._internal.modResults.android.manifest.manifest.application;
  expect(application.$['android:allowBackup']).toBe('false');
});
