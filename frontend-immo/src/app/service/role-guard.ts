import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth-service';

// Laisse passer seulement l'utilisateur qui a le role indique dans data: { role: ... }
// (les memes regles existent dans SecurityConfig cote back-end)
@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {

  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const roleAttendu = route.data['role'];
    if (!this.auth.isLoggedIn()) {
      return this.router.createUrlTree(['/connexion']);
    }
    if (this.auth.getRole() !== roleAttendu) {
      return this.router.createUrlTree(['/']);   // mauvais role : accueil
    }
    return true;
  }
}
