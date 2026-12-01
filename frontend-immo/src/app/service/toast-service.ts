import { Injectable } from '@angular/core';
import * as bootstrap from 'bootstrap';

@Injectable({
  providedIn: 'root',
})
export class ToastService {

  show(message: string, type: 'success' | 'danger' | 'warning' | 'info' = 'success', duration = 3500) {
    // Conteneur global (cree une seule fois)
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container position-fixed top-0 end-0 p-3';
      container.style.zIndex = '2000';
      document.body.appendChild(container);
    }

    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center border-0 text-bg-${type}`;
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');

    const ligne = document.createElement('div');
    ligne.className = 'd-flex';

    const corps = document.createElement('div');
    corps.className = 'toast-body';
    corps.textContent = message;          // textContent : pas d'injection HTML

    const fermer = document.createElement('button');
    fermer.type = 'button';
    fermer.className = 'btn-close btn-close-white me-2 m-auto';
    fermer.setAttribute('aria-label', 'Fermer');
    fermer.addEventListener('click', () => bootstrap.Toast.getInstance(toastEl)?.hide());

    ligne.appendChild(corps);
    ligne.appendChild(fermer);
    toastEl.appendChild(ligne);
    container.appendChild(toastEl);

    const toast = new bootstrap.Toast(toastEl, { delay: duration });
    toast.show();
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  }
}
