import { HttpErrorResponse } from '@angular/common/http';

// Retourne un message simple a afficher a l'utilisateur
export function messageErreur(err: unknown, defaut: string): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Impossible de joindre le serveur.';
    }
    if (typeof err.error === 'string' && err.error.length > 0 && err.error.length < 200) {
      return err.error;
    }
    if (err.error && typeof err.error.message === 'string' && err.error.message.length > 0) {
      return err.error.message;
    }
  }
  return defaut;
}
