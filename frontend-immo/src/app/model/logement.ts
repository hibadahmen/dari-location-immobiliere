export type StatutLogement = 'DISPONIBLE' | 'LOUE';

export interface Proprietaire {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
}

export interface Logement {
  id?: number;
  titre: string;
  description: string;
  prix: number;
  adresse: string;
  ville: string;
  nombreChambres: number;
  photo?: string;
  statut: StatutLogement;
  proprietaire?: Proprietaire;
}
