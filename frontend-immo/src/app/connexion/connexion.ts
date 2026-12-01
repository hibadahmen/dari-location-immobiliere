import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../service/auth-service';
import { ToastService } from '../service/toast-service';

@Component({
  selector: 'app-connexion',
  imports: [FormsModule, RouterLink],
  templateUrl: './connexion.html',
})
export class Connexion {
  credentials = { email: '', motDePasse: '' };
  error = '';
  envoiEnCours = false;

  constructor(private auth: AuthService, private router: Router, private toast: ToastService) {}

  onSubmit(form: NgForm): void {
    if (form.invalid || this.envoiEnCours) return;

    this.error = '';
    this.envoiEnCours = true;

    this.auth.login(this.credentials.email.trim(), this.credentials.motDePasse).subscribe({
      next: (profil) => {
        this.envoiEnCours = false;
        this.toast.show(`Bienvenue ${profil.prenom} !`, 'success');
        // le proprietaire arrive sur ses logements, le locataire sur l'accueil
        this.router.navigate([profil.role === 'PROPRIETAIRE' ? '/mes-logements' : '/']);
      },
      error: (err) => {
        this.envoiEnCours = false;
        this.error = err.status === 0
          ? 'Impossible de joindre le serveur.'
          : 'E-mail ou mot de passe incorrect.';
      }
    });
  }
}
