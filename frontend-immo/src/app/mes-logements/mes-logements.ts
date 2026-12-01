import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { Logement } from '../model/logement';
import { messageErreur } from '../service/erreur';
import { LogementService } from '../service/logement-service';
import { fermerModal, nettoyerModals, ouvrirModal } from '../service/modal-utils';
import { lirePhoto } from '../service/photo';
import { ToastService } from '../service/toast-service';

// Espace proprietaire : ajouter, modifier et supprimer ses logements
@Component({
  selector: 'app-mes-logements',
  imports: [FormsModule, NgxPaginationModule],
  templateUrl: './mes-logements.html',
})
export class MesLogements implements OnInit, OnDestroy {
  logements: Logement[] = [];
  errorMessage = '';
  chargement = true;
  p = 1;               // page courante
  keyword = '';        // recherche

  formulaire: Logement = this.logementVide();
  aSupprimer: Logement | null = null;
  envoiEnCours = false;

  constructor(private logementService: LogementService, private toast: ToastService) {}

  ngOnInit(): void {
    this.loadLogements();
  }

  ngOnDestroy(): void {
    nettoyerModals();
  }

  private logementVide(): Logement {
    return {
      titre: '',
      description: '',
      prix: 0,
      adresse: '',
      ville: '',
      nombreChambres: 1,
      statut: 'DISPONIBLE'
    };
  }

  loadLogements(): void {
    this.logementService.getMesLogements().subscribe({
      next: (data) => {
        this.logements = data;
        this.chargement = false;
        this.errorMessage = '';
      },
      error: (err) => {
        this.chargement = false;
        this.errorMessage = messageErreur(err, 'Erreur lors du chargement des logements');
      }
    });
  }

  get logementsFiltres(): Logement[] {
    const mot = this.keyword.trim().toLowerCase();
    return this.logements.filter(l =>
      l.titre.toLowerCase().includes(mot) ||
      l.ville.toLowerCase().includes(mot) ||
      l.adresse.toLowerCase().includes(mot)
    );
  }

  /* ouvrir le formulaire d'ajout */
  openAddModal(): void {
    this.formulaire = this.logementVide();
    ouvrirModal('logementModal');
  }

  /* ouvrir le formulaire de modification */
  openEditModal(logement: Logement): void {
    this.formulaire = { ...logement };     // copie : on ne modifie pas la ligne du tableau
    ouvrirModal('logementModal');
  }

  /* choisir une photo (reduite avant l'envoi) */
  choisirPhoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const fichier = input.files?.[0];
    if (!fichier) return;

    lirePhoto(fichier).then(
      (photo) => (this.formulaire.photo = photo),
      () => this.toast.show('Image invalide.', 'danger')
    );
  }

  retirerPhoto(): void {
    this.formulaire.photo = undefined;
  }

  /* soumission du formulaire (ajout ou modification) */
  onSubmit(form: NgForm): void {
    if (form.invalid || this.envoiEnCours) return;

    const f = this.formulaire;
    if (!f.titre.trim() || !f.description.trim() || !f.adresse.trim() || !f.ville.trim() ||
        !(f.prix > 0) || !Number.isInteger(f.nombreChambres) || f.nombreChambres < 0) {
      this.toast.show('Vérifiez les champs du logement.', 'danger');
      return;
    }

    const logement: Logement = {
      ...f,
      titre: f.titre.trim(),
      description: f.description.trim(),
      adresse: f.adresse.trim(),
      ville: f.ville.trim()
    };

    const ajout = logement.id === undefined;
    const requete = ajout
      ? this.logementService.createLogement(logement)
      : this.logementService.updateLogement(logement.id as number, logement);

    this.envoiEnCours = true;
    requete.subscribe({
      next: () => {
        this.envoiEnCours = false;
        fermerModal('logementModal');
        this.loadLogements();
        this.toast.show(ajout ? 'Logement ajouté avec succès' : 'Logement modifié avec succès', 'success');
      },
      error: (err) => {
        this.envoiEnCours = false;
        this.toast.show(messageErreur(err, 'Enregistrement impossible'), 'danger');
      }
    });
  }

  /* ouvrir la confirmation de suppression */
  openDeleteModal(logement: Logement): void {
    this.aSupprimer = logement;
    ouvrirModal('supprimerLogementModal');
  }

  confirmDelete(): void {
    const logement = this.aSupprimer;
    if (!logement || logement.id === undefined) return;

    this.logementService.deleteLogement(logement.id).subscribe({
      next: () => {
        fermerModal('supprimerLogementModal');
        this.aSupprimer = null;
        this.loadLogements();
        this.toast.show('Logement supprimé avec succès', 'success');
      },
      error: (err) => {
        this.toast.show(messageErreur(err, 'Suppression impossible'), 'danger');
      }
    });
  }
}
