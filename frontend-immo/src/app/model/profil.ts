// Utilisateur connecte (renvoye par /auth/login)
export interface Profil {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  role: 'LOCATAIRE' | 'PROPRIETAIRE';
}

// Donnees du formulaire d'inscription
export interface NouvelUtilisateur {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  motDePasse: string;
  role: 'LOCATAIRE' | 'PROPRIETAIRE';
}
