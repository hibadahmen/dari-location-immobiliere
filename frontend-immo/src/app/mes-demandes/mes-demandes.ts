import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { Demande, StatutDemande } from '../model/demande';
import { DemandeService } from '../service/demande-service';
import { messageErreur } from '../service/erreur';

// Espace locataire : suivi des demandes envoyees
@Component({
  selector: 'app-mes-demandes',
  imports: [RouterLink, NgxPaginationModule, DatePipe],
  templateUrl: './mes-demandes.html',
})
export class MesDemandes implements OnInit {
  demandes: Demande[] = [];
  errorMessage = '';
  chargement = true;
  p = 1;
  suppressionId: number | null = null;
erreurSuppression = '';

  readonly libelles: Record<StatutDemande, string> = {
    EN_ATTENTE: 'En attente',
    ACCEPTEE: 'Acceptée',
    REJETEE: 'Refusée'
  };

  constructor(private demandeService: DemandeService) {}

  ngOnInit(): void {
    this.demandeService.getMesDemandes().subscribe({
      next: (data) => {
        this.demandes = [...data].sort((a, b) => b.id - a.id);
        this.chargement = false;
      },
      error: (err) => {
        this.chargement = false;
        this.errorMessage = messageErreur(err, 'Erreur lors du chargement des demandes');
      }
    });
  }

  classeStatut(statut: StatutDemande): string {
    return statut === 'EN_ATTENTE' ? 'statut-attente' : statut === 'ACCEPTEE' ? 'statut-acceptee' : 'statut-rejetee';
  }
  supprimer(demande: Demande): void {
  if (this.suppressionId !== null) return;

  let question = `Supprimer la demande pour « ${demande.logement.titre} » ?`;
  question += '\nElle sera aussi supprimée des demandes reçues du propriétaire.';

  if (demande.statut === 'ACCEPTEE') {
    question += '\nLe logement restera loué.';
  }

  if (!window.confirm(question)) return;

  this.erreurSuppression = '';
  this.suppressionId = demande.id;

  this.demandeService.supprimerDemande(demande.id).subscribe({
    next: () => {
      this.demandes = this.demandes.filter(d => d.id !== demande.id);
      const dernierePage = Math.max(1, Math.ceil(this.demandes.length / 5));
      this.p = Math.min(this.p, dernierePage);
      this.suppressionId = null;
    },
    error: (err) => {
      this.erreurSuppression = messageErreur(err, 'Suppression impossible.');
      this.suppressionId = null;
    }
  });
}
}
