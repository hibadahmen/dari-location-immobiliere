import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Logement } from '../model/logement';
import { API } from './api';

@Injectable({
  providedIn: 'root',
})
export class LogementService {
  private apiUrl = API + '/logements';

  constructor(private http: HttpClient) {}

  /* tous les logements (public) */
  getLogements(): Observable<Logement[]> {
    return this.http.get<Logement[]>(this.apiUrl);
  }

  /* les logements du proprietaire connecte */
  getMesLogements(): Observable<Logement[]> {
    return this.http.get<Logement[]>(this.apiUrl + '/mes-logements');
  }

  createLogement(logement: Logement): Observable<Logement> {
    return this.http.post<Logement>(this.apiUrl, logement);
  }

  updateLogement(id: number, logement: Logement): Observable<Logement> {
    return this.http.put<Logement>(`${this.apiUrl}/${id}`, logement);
  }

  deleteLogement(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
