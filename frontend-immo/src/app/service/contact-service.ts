import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API } from './api';

export interface MessageContact {
  type: 'MESSAGE' | 'RECLAMATION';
  nom: string;
  email: string;
  sujet: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class ContactService {
  constructor(private http: HttpClient) {}

  envoyer(message: MessageContact): Observable<void> {
    return this.http.post<void>(API + '/api/contact', message);
  }
}
