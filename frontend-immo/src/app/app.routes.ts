import { Routes } from '@angular/router';
import { Home } from './home/home';
import { APropos } from './a-propos/a-propos';
import { Contact } from './contact/contact';
import { Connexion } from './connexion/connexion';
import { Inscription } from './inscription/inscription';
import { MesLogements } from './mes-logements/mes-logements';
import { MesDemandes } from './mes-demandes/mes-demandes';
import { DemandesRecues } from './demandes-recues/demandes-recues';
import { RoleGuard } from './service/role-guard';

export const routes: Routes = [
  // pages publiques
  { path: '', component: Home, pathMatch: 'full' },
  { path: 'a-propos', component: APropos },
  { path: 'contact', component: Contact },
  { path: 'connexion', component: Connexion },
  { path: 'inscription', component: Inscription },

  // locataire
  { path: 'mes-demandes', component: MesDemandes,
    canActivate: [RoleGuard], data: { role: 'ROLE_LOCATAIRE' } },

  // proprietaire
  { path: 'mes-logements', component: MesLogements,
    canActivate: [RoleGuard], data: { role: 'ROLE_PROPRIETAIRE' } },
  { path: 'demandes-recues', component: DemandesRecues,
    canActivate: [RoleGuard], data: { role: 'ROLE_PROPRIETAIRE' } },

  // si l'URL ne correspond a rien
  { path: '**', redirectTo: '' }
];
// les memes regles par role existent dans SecurityConfig (partie back-end)
