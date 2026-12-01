import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NouvelUtilisateur } from '../model/profil';
import { AuthService } from '../service/auth-service';
import { messageErreur } from '../service/erreur';
import { ToastService } from '../service/toast-service';

@Component({
  selector: 'app-inscription',
  imports: [FormsModule, RouterLink],
  templateUrl: './inscription.html',
})
export class Inscription {
  utilisateur: NouvelUtilisateur = {
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    motDePasse: '',
    role: 'LOCATAIRE'
  };

  envoiEnCours = false;
  error = '';

  constructor(private auth: AuthService, private router: Router, private toast: ToastService) {}

  choisirRole(role: 'LOCATAIRE' | 'PROPRIETAIRE'): void {
    this.utilisateur.role = role;
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || this.envoiEnCours) return;

    const u = this.utilisateur;
    const donnees: NouvelUtilisateur = {
      prenom: u.prenom.trim(),
      nom: u.nom.trim(),
      email: u.email.trim(),
      telephone: u.telephone.trim(),
      motDePasse: u.motDePasse,
      role: u.role
    };

    if (!donnees.prenom || !donnees.nom || !donnees.email || !donnees.telephone) {
      this.error = 'Remplissez tous les champs.';
      return;
    }

    this.error = '';
    this.envoiEnCours = true;

    this.auth.inscrire(donnees).subscribe({
      next: (profil) => {
        this.envoiEnCours = false;
        this.toast.show('Compte créé avec succès', 'success');
        this.router.navigate([profil.role === 'PROPRIETAIRE' ? '/mes-logements' : '/']);
      },
      error: (err) => {
        this.envoiEnCours = false;
        this.error = err.status === 409
          ? 'Cet email est déjà utilisé.'
          : messageErreur(err, 'Inscription impossible.');
      }
    });
  }
}
