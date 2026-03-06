// guards/role.guard.ts
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private router: Router) {}



    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const userJson = localStorage.getItem('user');
    if (!userJson) {
      this.router.navigate(['/login']);
      return false;
    }

    const user = JSON.parse(userJson);
    const userRole = user.role;

    // 👇 Ici on récupère les rôles autorisés depuis les data de la route
    const allowedRoles = route.data['allowedRoles'] as string[];

    // ✅ Sécurité : si allowedRoles est bien défini
    if (allowedRoles && allowedRoles.includes(userRole)) {
      return true;
    }

    // ❌ Accès refusé
    this.router.navigate(['/login']);
    return false;
  }
}
  /*canActivate(route: any): boolean {
    const expectedRoles = route.data['roles'];
    const userRole = localStorage.getItem('role');

    if (expectedRoles.includes(userRole)) {
      return true;
    }

    this.router.navigate(['/unauthorized']);
    return false;
  }*/
