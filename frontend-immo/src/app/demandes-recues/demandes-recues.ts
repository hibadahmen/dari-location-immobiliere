import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgxPaginationModule } from 'ngx-pagination';
import { Demande, StatutDemande } from '../model/demande';
import { DemandeService } from '../service/demande-service';
import { messageErreur } from '../service/erreur';
import { fermerModal, nettoyerModals, ouvrirModal } from '../service/modal-utils';
import { ToastService } from '../service/toast-service';

type Filtre = 'TOUTES' | StatutDemande;

// Espace proprietaire : demandes recues, a accepter ou refuser
@Component({
  selector: 'app-demandes-recues',
  imports: [NgxPaginationModule, DatePipe],
  templateUrl: './demandes-recues.html',
})
export class DemandesRecues implements OnInit, OnDestroy {
  demandes: Demande[] = [];
  errorMessage = '';
  chargement = true;
  p = 1;
  filtre: Filtre = 'TOUTES';

  // demande en cours de traitement (fenetre de confirmation)
  selection: Demande | null = null;
  action: 'ACCEPTER' | 'REFUSER' = 'ACCEPTER';

  readonly libelles: Record<StatutDemande, string> = {
    EN_ATTENTE: 'En attente',
    ACCEPTEE: 'Acceptée',
    REJETEE: 'Refusée'
  };

  constructor(private demandeService: DemandeService, private toast: ToastService) {}

  ngOnInit(): void {
    this.loadDemandes();
  }

  ngOnDestroy(): void {
    nettoyerModals();
  }

  loadDemandes(): void {
    this.demandeService.getDemandesRecues().subscribe({
      next: (data) => {
        // les plus recentes d'abord
        this.demandes = [...data].sort((a, b) => b.id - a.id);
        this.chargement = false;
        this.errorMessage = '';
      },
      error: (err) => {
        this.chargement = false;
        this.errorMessage = messageErreur(err, 'Erreur lors du chargement des demandes');
      }
    });
  }

  get demandesFiltrees(): Demande[] {
    return this.filtre === 'TOUTES'
      ? this.demandes
      : this.demandes.filter(d => d.statut === this.filtre);
  }

  compter(statut: StatutDemande): number {
    return this.demandes.filter(d => d.statut === statut).length;
  }

  changerFiltre(filtre: Filtre): void {
    this.filtre = filtre;
    this.p = 1;
  }

  classeStatut(statut: StatutDemande): string {
    return statut === 'EN_ATTENTE' ? 'statut-attente' : statut === 'ACCEPTEE' ? 'statut-acceptee' : 'statut-rejetee';
  }

  /* ouvrir la fenetre de confirmation */
  ouvrirConfirmation(demande: Demande, action: 'ACCEPTER' | 'REFUSER'): void {
    this.selection = demande;
    this.action = action;
    ouvrirModal('confirmDemandeModal');
  }

  confirmer(): void {
    const demande = this.selection;
    if (!demande) return;

    const requete = this.action === 'ACCEPTER'
      ? this.demandeService.accepterDemande(demande.id)
      : this.demandeService.refuserDemande(demande.id);

    requete.subscribe({
      next: () => {
        fermerModal('confirmDemandeModal');
        this.loadDemandes();
        this.toast.show(
          this.action === 'ACCEPTER' ? 'Demande acceptée. Le logement passe à « Loué ».' : 'Demande refusée.',
          'success'
        );
      },
      error: (err) => {
        fermerModal('confirmDemandeModal');
        this.toast.show(messageErreur(err, 'Action impossible'), 'danger');
        this.loadDemandes();
      }
    });
  }
}
