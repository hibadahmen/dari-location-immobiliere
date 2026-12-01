import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { map, Observable, switchMap } from 'rxjs';
import { NouvelUtilisateur, Profil } from '../model/profil';
import { API } from './api';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private baseUrl = API + '/auth';

  constructor(private http: HttpClient, private router: Router) {
    // un token expire ne sert a rien : on le supprime au demarrage
    if (this.getToken() && !this.isLoggedIn()) {
      this.effacer();
    }
  }

  // Connexion : le back-end renvoie le token + les infos de l'utilisateur
  login(email: string, motDePasse: string): Observable<Profil> {
    return this.http.post<any>(this.baseUrl + '/login', { email, motDePasse }).pipe(
      map(reponse => {
        localStorage.setItem('token', reponse.token);
        const profil: Profil = {
          id: reponse.id,
          prenom: reponse.prenom,
          nom: reponse.nom,
          email: reponse.email,
          telephone: reponse.telephone,
          role: reponse.role
        };
        localStorage.setItem('profil', JSON.stringify(profil));
        return profil;
      })
    );
  }

  // 1) creer le compte  2) se connecter directement
  inscrire(utilisateur: NouvelUtilisateur): Observable<Profil> {
    return this.http.post(API + '/utilisateurs', utilisateur).pipe(
      switchMap(() => this.login(utilisateur.email, utilisateur.motDePasse))
    );
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(redirection = '/') {
    this.effacer();
    this.router.navigate([redirection]);
  }

  isLoggedIn(): boolean {
    const payload = this.lirePayload();
    return payload !== null && (!payload.exp || payload.exp * 1000 > Date.now());
  }

  // "ROLE_LOCATAIRE" ou "ROLE_PROPRIETAIRE" (claim ajoute par le back-end)
  getRole(): string | null {
    return this.isLoggedIn() ? this.lirePayload().role : null;
  }

  // l'email est dans "sub"
  getUsername(): string | null {
    return this.isLoggedIn() ? this.lirePayload().sub : null;
  }

  getProfil(): Profil | null {
    const texte = localStorage.getItem('profil');
    if (!texte || !this.isLoggedIn()) return null;
    try {
      return JSON.parse(texte);
    } catch {
      return null;
    }
  }

  estLocataire(): boolean {
    return this.getRole() === 'ROLE_LOCATAIRE';
  }

  estProprietaire(): boolean {
    return this.getRole() === 'ROLE_PROPRIETAIRE';
  }

  private effacer() {
    localStorage.removeItem('token');
    localStorage.removeItem('profil');
  }

  // Decode la partie centrale du JWT (base64url)
  private lirePayload(): any | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      let base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4) base64 += '=';
      return JSON.parse(atob(base64));
    } catch {
      return null;
    }
  }
}
