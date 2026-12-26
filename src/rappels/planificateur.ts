/** Notification à afficher par le téléphone, même hors ligne et appli fermée. */
export interface NotificationAPlanifier {
  id: string;
  titre: string;
  corps: string;
  moment: Date;
  /** Identifiants des batteries comptées, gardés avec la notification et invisibles pour le pilote (ticket 052). */
  batteries: readonly string[];
}

export interface NotificationEnPlace {
  id: string;
  /** `null` : liste absente, vide ou mal formée. On ne sait pas qui la notification compte. */
  batteries: readonly string[] | null;
}

/** Ce que les rappels demandent au téléphone ; `planificateurExpo` dans l'appli, un faux dans les tests. */
export interface Planificateur {
  /**
   * Dit si un rappel peut s'afficher, sans jamais demander l'autorisation au pilote. « Non » aussi
   * s'il a coupé les seuls rappels de batteries dans les réglages du téléphone.
   */
  estAutorise(): Promise<boolean>;
  /** Toutes les notifications en attente de l'appli. */
  lister(): Promise<NotificationEnPlace[]>;
  annuler(id: string): Promise<void>;
  /** Remplace la notification en attente qui porterait le même identifiant. */
  planifier(notification: NotificationAPlanifier): Promise<void>;
}
