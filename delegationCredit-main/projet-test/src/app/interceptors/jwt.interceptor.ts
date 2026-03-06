import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  constructor() {}

   intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Récupère le token depuis le localStorage
    const token = localStorage.getItem('token');
    console.log('Token envoyé:', token);
    // S’il y a un token, on clone la requête avec le header Authorization
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
  } else {
    console.warn('[JwtInterceptor] Aucun token trouvé dans localStorage');
  }


    // Passe la requête au handler suivant
    return next.handle(request);
  }
}
