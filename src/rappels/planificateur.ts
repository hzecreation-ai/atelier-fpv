/** Notification à afficher par le téléphone, même hors ligne et appli fermée. */
export interface NotificationAPlanifier {
  id: string;
  titre: string;
  corps: string;
  moment: Date;
}

/** Ce que les rappels demandent au téléphone ; `planificateurExpo` dans l'appli, un faux dans les tests. */
export interface Planificateur {
  /** Lit l'autorisation, sans jamais la demander au pilote. */
  estAutorise(): Promise<boolean>;
  /** Identifiants de toutes les notifications en attente de l'appli. */
  lister(): Promise<string[]>;
  annuler(id: string): Promise<void>;
  /** Remplace la notification en attente qui porterait le même identifiant. */
  planifier(notification: NotificationAPlanifier): Promise<void>;
}
