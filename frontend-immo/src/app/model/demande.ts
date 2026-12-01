import { Logement, Proprietaire } from './logement';

export type StatutDemande = 'EN_ATTENTE' | 'ACCEPTEE' | 'REJETEE';

export interface Demande {
  id: number;
  date: string;
  dateDebut: string;
  dateFin: string;
  message: string;
  statut: StatutDemande;
  locataire: Proprietaire;   // meme structure : nom, prenom, email, telephone
  logement: Logement;
}
