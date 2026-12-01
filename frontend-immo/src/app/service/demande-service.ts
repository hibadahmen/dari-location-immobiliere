import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Demande } from '../model/demande';
import { API } from './api';

@Injectable({
  providedIn: 'root',
})
export class DemandeService {
  private apiUrl = API + '/demandes';

  constructor(private http: HttpClient) {}

  /* locataire : mes demandes envoyees */
  getMesDemandes(): Observable<Demande[]> {
    return this.http.get<Demande[]>(this.apiUrl + '/mes-demandes');
  }

  /* proprietaire : demandes recues */
  getDemandesRecues(): Observable<Demande[]> {
    return this.http.get<Demande[]>(this.apiUrl + '/recues');
  }

  /* locataire : envoyer une demande (le proprietaire recoit un email) */
  envoyerDemande(logementId: number, dateDebut: string, dateFin: string, message: string): Observable<Demande> {
    return this.http.post<Demande>(this.apiUrl, {
      logement: { id: logementId },
      dateDebut,
      dateFin,
      message
    });
  }
  supprimerDemande(id: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/${id}`);
}

  accepterDemande(id: number): Observable<Demande> {
    return this.http.put<Demande>(`${this.apiUrl}/${id}/accepter`, {});
  }

  refuserDemande(id: number): Observable<Demande> {
    return this.http.put<Demande>(`${this.apiUrl}/${id}/refuser`, {});
  }
}
