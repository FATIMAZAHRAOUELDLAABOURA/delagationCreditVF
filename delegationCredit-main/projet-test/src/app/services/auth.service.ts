import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { Observable, tap } from 'rxjs';
import { environment } from 'src/environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = `${environment.apiUrl}/auth`;
  constructor(private http: HttpClient) {}

  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/login`, credentials).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        const decodedToken = this.decodeToken(response.token);
        localStorage.setItem('role', decodedToken.role);
      })
    );
  }
  
  decodeToken(token: string): any {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  }

  register(user: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, user);
  }


  extractEmailFromToken(token: string): string {
    const decoded: any = jwtDecode(token);
    return decoded.sub; // ou decoded.email si ton token contient 'email' au lieu de 'sub'
  }
  
  extractRoleFromToken(token: string): string {
    const decoded: any = jwtDecode(token);
    return decoded.role;
  }

  getCurrentUser() {
  const userJson = localStorage.getItem('user');
  return userJson ? JSON.parse(userJson) : null;
}

getUserRole(): string {
    return localStorage.getItem('role') || '';
  }


}
