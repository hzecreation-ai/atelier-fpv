/** Lecture des segments et de la position GPS d'un JPEG, écrite à part du code de l'appli pour le vérifier. */

/** Marqueurs avant les données de l'image, et le segment EXIF entier (FF E1 compris) s'il y en a un. */
export function segments(octets: Uint8Array) {
  const vue = Buffer.from(octets);
  const marqueurs: number[] = [];
  let exif: Buffer | null = null;
  for (let i = 2; i < vue.length; i += 2 + vue.readUInt16BE(i + 2)) {
    const marqueur = vue[i + 1];
    marqueurs.push(marqueur);
    if (marqueur === 0xda) break;
    const segment = vue.subarray(i, i + 2 + vue.readUInt16BE(i + 2));
    if (marqueur === 0xe1 && segment.subarray(4, 8).toString() === 'Exif') exif = segment;
  }
  return { marqueurs, exif };
}

/** `null` si le fichier n'a pas de position. */
export function lirePosition(octets: Uint8Array) {
  const { exif } = segments(octets);
  if (!exif) return null;
  const tiff = exif.subarray(10);
  const petit = tiff.toString('latin1', 0, 2) === 'II';
  const u16 = (i: number) => (petit ? tiff.readUInt16LE(i) : tiff.readUInt16BE(i));
  const u32 = (i: number) => (petit ? tiff.readUInt32LE(i) : tiff.readUInt32BE(i));
  const valeurs = (table: number) =>
    new Map(Array.from({ length: u16(table) }, (_vide, n) => [u16(table + 2 + n * 12), u32(table + 10 + n * 12)]));
  const gps = valeurs(u32(4)).get(0x8825);
  if (gps === undefined) return null;
  const angle = (place: number) => [0, 8, 16].map((n) => u32(place + n) / u32(place + n + 4));
  const position = valeurs(gps);
  return { latitude: angle(position.get(2)!), longitude: angle(position.get(4)!) };
}
