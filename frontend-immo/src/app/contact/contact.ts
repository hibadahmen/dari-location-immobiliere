import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../service/auth-service';
import { ContactService, MessageContact } from '../service/contact-service';
import { messageErreur } from '../service/erreur';
import { ToastService } from '../service/toast-service';

@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.html',
})
export class Contact {
  formulaire: MessageContact;
  envoiEnCours = false;

  constructor(
    private contactService: ContactService,
    private auth: AuthService,
    private toast: ToastService
  ) {
    // si l'utilisateur est connecte, on pre-remplit son nom et son email
    const profil = this.auth.getProfil();
    this.formulaire = {
      type: 'MESSAGE',
      nom: profil ? `${profil.prenom} ${profil.nom}` : '',
      email: profil ? profil.email : '',
      sujet: '',
      message: ''
    };
  }

  envoyer(form: NgForm): void {
    if (form.invalid || this.envoiEnCours) return;

    const message: MessageContact = {
      type: this.formulaire.type,
      nom: this.formulaire.nom.trim(),
      email: this.formulaire.email.trim(),
      sujet: this.formulaire.sujet.trim(),
      message: this.formulaire.message.trim()
    };

    if (!message.nom || !message.sujet || !message.message) {
      this.toast.show('Renseignez votre nom, le sujet et votre message.', 'danger');
      return;
    }

    this.envoiEnCours = true;
    this.contactService.envoyer(message).subscribe({
      next: () => {
        this.envoiEnCours = false;
        this.formulaire.sujet = '';
        this.formulaire.message = '';
        form.resetForm({ ...this.formulaire });
        this.toast.show('Votre message a bien été envoyé. Merci !', 'success');
      },
      error: (err) => {
        this.envoiEnCours = false;
        this.toast.show(messageErreur(err, 'L’envoi a échoué. Réessayez.'), 'danger');
      }
    });
  }
}
