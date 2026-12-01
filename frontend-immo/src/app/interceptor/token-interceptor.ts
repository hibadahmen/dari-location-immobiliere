import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../service/auth-service';
import { ToastService } from '../service/toast-service';

// Ajoute  Authorization: Bearer <token>  a chaque requete
// (enregistre dans app.config.ts avec withInterceptors)
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);

  if (auth.isLoggedIn()) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${auth.getToken()}`
      }
    });
  }

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      // token refuse par le serveur : on deconnecte
      if (err.status === 401 && auth.getToken() && !req.url.includes('/auth/login')) {
        auth.logout('/connexion');
        toast.show('Session expirée, reconnectez-vous.', 'warning');
      }
      return throwError(() => err);
    })
  );
};
