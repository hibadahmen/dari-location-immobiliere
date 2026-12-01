import * as bootstrap from 'bootstrap';

// Ouvre une modal Bootstrap a partir de son id
export function ouvrirModal(id: string): void {
  const element = document.getElementById(id);
  if (element) {
    bootstrap.Modal.getOrCreateInstance(element).show();
  }
}

export function fermerModal(id: string): void {
  const element = document.getElementById(id);
  if (element) {
    bootstrap.Modal.getInstance(element)?.hide();
  }
}

// A appeler quand on quitte une page : retire un fond noir reste affiche
export function nettoyerModals(): void {
  document.querySelectorAll('.modal-backdrop').forEach(e => e.remove());
  document.body.classList.remove('modal-open');
  document.body.style.removeProperty('overflow');
  document.body.style.removeProperty('padding-right');
}
