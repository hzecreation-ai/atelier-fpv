/**
 * Migration 001 : toutes les tables du MVP (architecture §4).
 *
 * Tables STRICT : SQLite refuse une valeur du mauvais type au lieu de la ranger telle quelle.
 * Une donnée inconnue vaut NULL (« donnée manquante »), jamais 0.
 * Dates : ISO 8601 UTC. Oui/non : 1/0. Colonnes JSON : texte encodé par les dépôts, vérifié par
 * `json_valid` (qui laisse passer NULL là où la colonne l'accepte).
 */
export const MIGRATION_001 = `
CREATE TABLE piece_perso (
  id TEXT PRIMARY KEY NOT NULL,
  -- Liste des catégories validée en amont (schéma du catalogue), pas figée ici.
  categorie TEXT NOT NULL CHECK (categorie <> ''),
  nom TEXT NOT NULL CHECK (nom <> ''),
  marque TEXT,
  poids_g REAL CHECK (poids_g >= 0),
  prix_centimes INTEGER CHECK (prix_centimes >= 0),
  caracteristiques TEXT NOT NULL CHECK (json_valid(caracteristiques)),
  source_texte TEXT,
  id_catalogue_origine TEXT,
  cree_le TEXT NOT NULL,
  modifie_le TEXT NOT NULL,
  archive INTEGER NOT NULL DEFAULT 0 CHECK (archive IN (0, 1)),
  -- Poids obligatoire (CAT-2), sauf copie d'une pièce du catalogue dont le poids est inconnu.
  CHECK (poids_g IS NOT NULL OR id_catalogue_origine IS NOT NULL)
) STRICT;
CREATE INDEX idx_piece_perso_origine ON piece_perso (id_catalogue_origine);

CREATE TABLE build (
  id TEXT PRIMARY KEY NOT NULL,
  nom TEXT NOT NULL,
  notes TEXT,
  style_vol TEXT CHECK (style_vol IN ('calme', 'freestyle', 'course')),
  -- Poussée à plein gaz d'UN moteur, comme sur une fiche de fabricant (confirmé par le PO).
  poussee_saisie_g REAL CHECK (poussee_saisie_g > 0),
  cree_le TEXT NOT NULL,
  modifie_le TEXT NOT NULL
) STRICT;

CREATE TABLE build_piece (
  id TEXT PRIMARY KEY NOT NULL,
  build_id TEXT NOT NULL REFERENCES build (id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN
    ('chassis', 'moteur', 'helice', 'esc', 'fc', 'batterie', 'camera', 'vtx', 'recepteur', 'divers')),
  ref_type TEXT CHECK (ref_type IN ('catalogue', 'perso')),
  ref_id TEXT,
  -- Ignorée par le calcul pour moteur et helice : toujours 4 par quad (CAL-2).
  quantite INTEGER NOT NULL CHECK (quantite > 0),
  libelle_divers TEXT,
  poids_divers_g REAL CHECK (poids_divers_g >= 0),
  CHECK ((ref_type IS NULL) = (ref_id IS NULL)),
  -- Seul un « divers » peut être saisi librement, sans pièce derrière.
  CHECK (ref_id IS NOT NULL OR role = 'divers')
) STRICT;
CREATE INDEX idx_build_piece_build ON build_piece (build_id);
CREATE INDEX idx_build_piece_ref ON build_piece (ref_type, ref_id);
CREATE UNIQUE INDEX idx_build_piece_role ON build_piece (build_id, role) WHERE role <> 'divers';

CREATE TABLE quad (
  id TEXT PRIMARY KEY NOT NULL,
  nom TEXT NOT NULL,
  photo_chemin TEXT,
  -- Le quad a ses propres instantanés : supprimer le build d'origine ne lui enlève rien.
  build_origine_id TEXT REFERENCES build (id) ON DELETE SET NULL,
  date_construction TEXT,
  poids_pese_g REAL CHECK (poids_pese_g > 0),
  notes TEXT,
  style_vol TEXT CHECK (style_vol IN ('calme', 'freestyle', 'course')),
  cree_le TEXT NOT NULL,
  modifie_le TEXT NOT NULL,
  archive INTEGER NOT NULL DEFAULT 0 CHECK (archive IN (0, 1))
) STRICT;
CREATE INDEX idx_quad_build_origine ON quad (build_origine_id);

CREATE TABLE quad_piece (
  id TEXT PRIMARY KEY NOT NULL,
  quad_id TEXT NOT NULL REFERENCES quad (id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN
    ('chassis', 'moteur', 'helice', 'esc', 'fc', 'batterie', 'camera', 'vtx', 'recepteur', 'divers')),
  ref_type TEXT CHECK (ref_type IN ('catalogue', 'perso')),
  ref_id TEXT,
  quantite INTEGER NOT NULL CHECK (quantite > 0),
  instantane TEXT NOT NULL CHECK (json_valid(instantane)),
  CHECK ((ref_type IS NULL) = (ref_id IS NULL)),
  CHECK (ref_id IS NOT NULL OR role = 'divers')
) STRICT;
CREATE INDEX idx_quad_piece_quad ON quad_piece (quad_id);
CREATE INDEX idx_quad_piece_ref ON quad_piece (ref_type, ref_id);
CREATE UNIQUE INDEX idx_quad_piece_role ON quad_piece (quad_id, role) WHERE role <> 'divers';

CREATE TABLE quad_historique (
  id TEXT PRIMARY KEY NOT NULL,
  quad_id TEXT NOT NULL REFERENCES quad (id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN
    ('chassis', 'moteur', 'helice', 'esc', 'fc', 'batterie', 'camera', 'vtx', 'recepteur', 'divers')),
  piece_retiree TEXT CHECK (json_valid(piece_retiree)),
  piece_posee TEXT CHECK (json_valid(piece_posee)),
  note TEXT,
  CHECK (piece_retiree IS NOT NULL OR piece_posee IS NOT NULL)
) STRICT;
CREATE INDEX idx_quad_historique_quad ON quad_historique (quad_id, date);

CREATE TABLE batterie (
  id TEXT PRIMARY KEY NOT NULL,
  -- Contenu du QR collé sur la batterie : 8 caractères, ne change jamais (architecture §8).
  code TEXT NOT NULL UNIQUE CHECK (length(code) = 8),
  numero TEXT NOT NULL CHECK (numero <> ''),
  nom TEXT,
  s INTEGER NOT NULL CHECK (s > 0),
  capacite_mah INTEGER NOT NULL CHECK (capacite_mah > 0),
  c REAL CHECK (c > 0),
  marque TEXT,
  date_achat TEXT,
  prix_centimes INTEGER CHECK (prix_centimes >= 0),
  poids_g REAL CHECK (poids_g >= 0),
  etat TEXT NOT NULL CHECK (etat IN ('bonne', 'a_surveiller', 'gonflee', 'retiree')),
  chargee_depuis TEXT,
  cree_le TEXT NOT NULL,
  modifie_le TEXT NOT NULL
) STRICT;

-- Cycles et mesures bloquent la suppression d'une batterie ou d'un quad (pas de CASCADE).
CREATE TABLE cycle (
  id TEXT PRIMARY KEY NOT NULL,
  batterie_id TEXT NOT NULL REFERENCES batterie (id) ON DELETE RESTRICT,
  date TEXT NOT NULL,
  quad_id TEXT REFERENCES quad (id) ON DELETE RESTRICT,
  duree_vol_s INTEGER CHECK (duree_vol_s >= 0),
  tension_repos_mv_par_element INTEGER CHECK (tension_repos_mv_par_element > 0),
  annule INTEGER NOT NULL DEFAULT 0 CHECK (annule IN (0, 1))
) STRICT;
CREATE INDEX idx_cycle_batterie ON cycle (batterie_id, annule, date);
CREATE INDEX idx_cycle_quad ON cycle (quad_id);

CREATE TABLE batterie_quad (
  batterie_id TEXT NOT NULL REFERENCES batterie (id) ON DELETE CASCADE,
  quad_id TEXT NOT NULL REFERENCES quad (id) ON DELETE CASCADE,
  PRIMARY KEY (batterie_id, quad_id)
) STRICT;
CREATE INDEX idx_batterie_quad_quad ON batterie_quad (quad_id);

CREATE TABLE resistance_interne (
  id TEXT PRIMARY KEY NOT NULL,
  batterie_id TEXT NOT NULL REFERENCES batterie (id) ON DELETE RESTRICT,
  date TEXT NOT NULL,
  valeur_totale_mohm REAL NOT NULL CHECK (valeur_totale_mohm > 0),
  valeurs_par_element_mohm TEXT CHECK (json_valid(valeurs_par_element_mohm))
) STRICT;
CREATE INDEX idx_resistance_interne_batterie ON resistance_interne (batterie_id, date);

CREATE TABLE evenement_batterie (
  id TEXT PRIMARY KEY NOT NULL,
  batterie_id TEXT NOT NULL REFERENCES batterie (id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('etat', 'chargee', 'stockage')),
  valeur TEXT
) STRICT;
CREATE INDEX idx_evenement_batterie_batterie ON evenement_batterie (batterie_id, date);

CREATE TABLE reglage (
  cle TEXT PRIMARY KEY NOT NULL,
  valeur TEXT NOT NULL
) STRICT;
`;
