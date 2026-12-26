/** Revue du premier build Android : ce que `app.json` ne doit pas casser, icône des rappels, fichiers à ne jamais committer. */

/* eslint-disable @typescript-eslint/no-require-imports */
const { execFileSync, spawnSync } = require('child_process') as {
  execFileSync(commande: string, arguments_: string[], options: object): string;
  spawnSync(commande: string, arguments_: string[]): { status: number };
};
const { readFileSync, readdirSync } = require('fs') as {
  readFileSync(chemin: string): Uint8Array;
  readdirSync(chemin: string, options: { recursive: true; encoding: 'utf8' }): string[];
};
const { inflateSync } = require('zlib') as { inflateSync(donnees: Uint8Array): Uint8Array };
/* eslint-enable @typescript-eslint/no-require-imports */

interface Calcul {
  android: { blockedPermissions?: string[] };
  _internal: {
    modResults: {
      android: { manifest: { manifest: { 'uses-permission': { $: Record<string, string> }[] } } };
      ios: { entitlements: Record<string, unknown>; infoPlist: Record<string, unknown> };
    };
  };
}
let calcul: Calcul;
beforeAll(() => {
  calcul = JSON.parse(
    execFileSync('node', ['node_modules/expo/bin/cli', 'config', '--type', 'introspect', '--json'], {
      encoding: 'utf8', maxBuffer: 50_000_000, timeout: 50_000, env: { ...process.env, EXPO_NO_TELEMETRY: '1', FORCE_COLOR: '0' },
    }),
  ) as Calcul;
}, 60_000);

// Rappels, appareil photo, galerie, partage : leurs bibliothèques demandent ces autorisations, `app.json` ne doit pas les retirer.
// `ACCESS_NETWORK_STATE` : l'envoi de mesures de ML Kit la lit sans vérifier qu'il l'a.
it.each(['CAMERA', 'POST_NOTIFICATIONS', 'RECEIVE_BOOT_COMPLETED', 'VIBRATE', 'READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE', 'ACCESS_NETWORK_STATE'])(
  '%s : jamais retirée',
  (nom) => {
    const complet = `android.permission.${nom}`;
    expect(calcul.android.blockedPermissions ?? []).not.toContain(complet);
    const lignes = calcul._internal.modResults.android.manifest.manifest['uses-permission'];
    expect(lignes.filter(({ $ }) => $['android:name'] === complet && $['tools:node'] === 'remove')).toEqual([]);
  },
);

/** Retirées au 054b, avec la fonction qui en aurait besoin. Si l'appli l'appelle un jour, l'autorisation est à remettre. */
it.each([
  ['com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE', /getInstallReferrer/],
  ['com.google.android.c2dm.permission.RECEIVE', /PushToken|registerTaskAsync|subscribeToTopic/],
  ['android.permission.WAKE_LOCK', /PushToken|registerTaskAsync|subscribeToTopic|HeadlessTask/],
  ['com.sec.android.provider.badge.permission.WRITE', /setBadgeCount/],
  ['com.huawei.android.launcher.permission.CHANGE_BADGE', /setBadgeCount/],
  ['android.permission.READ_APP_BADGE', /setBadgeCount/],
])('%s : retirée, et rien dans notre code n’en a besoin', (nom, appel) => {
  const lignes = calcul._internal.modResults.android.manifest.manifest['uses-permission'].filter(({ $ }) => $['android:name'] === nom);
  expect(lignes.map(({ $ }) => $['tools:node'])).toEqual(['remove']);
  const appelants = ['app', 'src'].flatMap((dossier) =>
    readdirSync(dossier, { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && appel.test(String.fromCharCode(...readFileSync(`${dossier}/${f}`)))),
  );
  expect(appelants).toEqual([]);
});

it('autorisations retirées : cette liste et aucune autre', () => {
  // En ajouter une demande la même preuve qu'au 054b (`docs/premier-build-android.md`, §7) : un rappel perdu coûte plus qu'une ligne de moins.
  const pastilles = /^(com\.(sec|htc|sonyericsson|sonymobile|anddoes|majeur|huawei|oppo)\.|me\.everything\.|android\.permission\.READ_APP_BADGE$)/;
  const retirees = calcul._internal.modResults.android.manifest.manifest['uses-permission'].filter(({ $ }) => $['tools:node'] === 'remove').map(({ $ }) => $['android:name']);
  expect(retirees.filter((nom) => !pastilles.test(nom)).sort()).toEqual([
    'android.permission.RECORD_AUDIO',
    'android.permission.SYSTEM_ALERT_WINDOW',
    'android.permission.WAKE_LOCK',
    'com.google.android.c2dm.permission.RECEIVE',
    'com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE',
  ]);
});

it('expo-notifications : les rappels locaux ne prennent aucun verrou d’éveil (WAKE_LOCK est retirée)', () => {
  // Une version future qui en prendrait un planterait à l'heure du rappel : remettre alors l'autorisation.
  const dossier = 'node_modules/expo-notifications/android/src/main';
  const fichiers = readdirSync(dossier, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(kt|java|xml)$/.test(f));
  const contenu = (f: string) => new TextDecoder().decode(readFileSync(`${dossier}/${f}`));
  expect(fichiers.filter((f) => /ExpoSchedulingDelegate|NotificationsService/.test(f)).length).toBeGreaterThanOrEqual(2);
  expect(fichiers.filter((f) => /WakeLock|WAKE_LOCK|WakefulBroadcastReceiver|JobIntentService|HeadlessJsTask|androidx\.work/.test(contenu(f)))).toEqual([]);
});

it('iPhone : aucun droit aux notifications d’un serveur', () => {
  const { entitlements, infoPlist } = calcul._internal.modResults.ios;
  expect(entitlements['aps-environment']).toBeUndefined();
  expect(infoPlist.UIBackgroundModes ?? []).not.toContain('remote-notification');
});

/** Pixels d'un PNG 8 bits RVBA sans entrelacement. */
function lirePng(chemin: string) {
  const octets = readFileSync(chemin);
  const vue = new DataView(octets.buffer, octets.byteOffset, octets.byteLength);
  const largeur = vue.getUint32(16);
  const hauteur = vue.getUint32(20);
  const format = [...octets.slice(24, 29)];
  const morceaux: number[] = [];
  for (let p = 8; p < octets.length; p += 12 + vue.getUint32(p)) {
    if (String.fromCharCode(...octets.slice(p + 4, p + 8)) === 'IDAT') morceaux.push(...octets.slice(p + 8, p + 8 + vue.getUint32(p)));
  }
  const brut = inflateSync(Uint8Array.from(morceaux));
  const ligne = largeur * 4;
  const pixels = new Uint8Array(ligne * hauteur);
  for (let y = 0; y < hauteur; y += 1) {
    const filtre = brut[y * (ligne + 1)];
    for (let i = 0; i < ligne; i += 1) {
      const a = i > 3 ? pixels[y * ligne + i - 4] : 0;
      const b = y > 0 ? pixels[(y - 1) * ligne + i] : 0;
      const c = i > 3 && y > 0 ? pixels[(y - 1) * ligne + i - 4] : 0;
      const q = a + b - c;
      const [pa, pb, pc] = [Math.abs(q - a), Math.abs(q - b), Math.abs(q - c)];
      const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      pixels[y * ligne + i] = brut[y * (ligne + 1) + 1 + i] + [0, a, b, (a + b) >> 1, paeth][filtre];
    }
  }
  return { largeur, hauteur, format, pixels };
}

it('icône des rappels : 96 × 96, dessin blanc sur fond transparent, ni vide ni plein', () => {
  const { largeur, hauteur, format, pixels } = lirePng('assets/images/notification-icon.png');
  expect([largeur, hauteur]).toEqual([96, 96]);
  expect(format).toEqual([8, 6, 0, 0, 0]);
  let opaques = 0;
  let colores = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue;
    opaques += 1;
    // Bords adoucis : gris, à demi transparents ; Android n'en garde que la transparence.
    const [rouge, vert, bleu] = pixels.slice(i, i + 3);
    if (rouge !== vert || vert !== bleu || (pixels[i + 3] === 255 && rouge < 255)) colores += 1;
  }
  expect(colores).toBe(0);
  const part = opaques / (largeur * hauteur);
  expect(part).toBeGreaterThan(0.2);
  expect(part).toBeLessThan(0.7);
  // Coins transparents : Android ne garde que la transparence, un fond plein donnerait un carré blanc.
  for (const coin of [0, largeur - 1, largeur * (hauteur - 1), largeur * hauteur - 1]) expect(pixels[coin * 4 + 3]).toBe(0);
});

it.each(['android/app/build.gradle', 'cle.jks', 'cle.keystore', 'keystore.properties', 'credentials.json', 'A-normale.apk', 'app-release.aab'])(
  'Git ignore %s',
  (fichier) => expect(spawnSync('git', ['check-ignore', '-q', '--no-index', fichier]).status).toBe(0),
);
