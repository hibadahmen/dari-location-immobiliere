import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { CarteLogement } from '../carte-logement/carte-logement';
import { Logement } from '../model/logement';
import { AuthService } from '../service/auth-service';
import { DemandeService } from '../service/demande-service';
import { messageErreur } from '../service/erreur';
import { LogementService } from '../service/logement-service';
import { fermerModal, nettoyerModals, ouvrirModal } from '../service/modal-utils';
import { ToastService } from '../service/toast-service';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink, NgxPaginationModule, CarteLogement],
  templateUrl: './home.html',
})
export class Home implements OnInit, OnDestroy {
  logements: Logement[] = [];
  chargement = true;
  errorMessage = '';

  // filtres + pagination
  ville = '';
  prixMax: number | null = null;
  p = 1;

  // logement ouvert dans la fenetre de details + formulaire de demande
  choisi: Logement | null = null;
  formulaire = { dateDebut: '', dateFin: '', message: '' };
  envoiEnCours = false;
  aujourdhui = new Date().toLocaleDateString('en-CA');   // format yyyy-MM-dd

  constructor(
    public auth: AuthService,
    private logementService: LogementService,
    private demandeService: DemandeService,
    private toast: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadLogements();
  }

  ngOnDestroy(): void {
    nettoyerModals();
  }

  loadLogements(): void {
    this.logementService.getLogements().subscribe({
      next: (data) => {
        this.logements = data;
        this.chargement = false;
      },
      error: (err) => {
        this.chargement = false;
        this.errorMessage = messageErreur(err, 'Erreur lors du chargement des logements');
      }
    });
  }

  get logementsFiltres(): Logement[] {
    const recherche = this.ville.trim().toLowerCase();
    return this.logements.filter(l =>
      (l.ville.toLowerCase().includes(recherche) || l.titre.toLowerCase().includes(recherche)) &&
      (this.prixMax === null || this.prixMax === undefined || l.prix <= this.prixMax)
    );
  }

  reinitialiserFiltres(): void {
    this.ville = '';
    this.prixMax = null;
    this.p = 1;
  }

  get datesInvalides(): boolean {
    const { dateDebut, dateFin } = this.formulaire;
    return Boolean(dateDebut && dateFin && dateFin < dateDebut);
  }

  // Ouvrir la fenetre de details d'un logement
  voir(logement: Logement): void {
    this.choisi = logement;
    this.formulaire = { dateDebut: '', dateFin: '', message: '' };
    ouvrirModal('detailLogementModal');
  }

  // Un visiteur non connecte doit d'abord se connecter
  allerConnexion(): void {
    fermerModal('detailLogementModal');
    nettoyerModals();
    this.toast.show('Connectez-vous pour envoyer une demande.', 'info');
    this.router.navigate(['/connexion']);
  }

  envoyerDemande(): void {
    const logement = this.choisi;
    if (!logement || logement.id === undefined || this.envoiEnCours) return;
    const { dateDebut, dateFin, message } = this.formulaire;
    if (!dateDebut || !dateFin || this.datesInvalides || !message.trim()) return;

    this.envoiEnCours = true;
    this.demandeService.envoyerDemande(logement.id, dateDebut, dateFin, message.trim()).subscribe({
      next: () => {
        this.envoiEnCours = false;
        fermerModal('detailLogementModal');
        nettoyerModals();
        this.toast.show('Demande envoyée. Le propriétaire a été prévenu par email.', 'success');
        this.router.navigate(['/mes-demandes']);
      },
      error: (err) => {
        this.envoiEnCours = false;
        this.toast.show(messageErreur(err, 'Envoi impossible'), 'danger');
      }
    });
  }
}
