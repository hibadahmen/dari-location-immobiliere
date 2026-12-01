import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../service/auth-service';
import { ToastService } from '../service/toast-service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  menuOuvert = false;

  constructor(public auth: AuthService, private toast: ToastService) {}

  fermerMenu() {
    this.menuOuvert = false;
  }

  deconnecter() {
    this.fermerMenu();
    this.auth.logout('/');
    this.toast.show('Vous êtes déconnecté.', 'info');
  }
}
