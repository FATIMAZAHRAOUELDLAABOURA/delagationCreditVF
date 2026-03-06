import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { RoleGuard } from './guards/role.guard';
import { UserListComponent } from './components/user-list/user-list.component';
import { ProjetComponent } from './components/projet-propose/projet/projet.component';
import { ComiteCentralComponent } from './components/comite-central/comite-central.component';
import { ProjetSuiviComponent } from './components/projet-propose/projet-suivi/projet-suivi.component';
import { ComiteCentralSuiviComponent } from './components/comite-central-suivi/comite-central-suivi.component';
import { ParametrageComponent } from './components/parametrage/parametrage.component';
import { EtatRegionComponent } from './components/etat-region/etat-region.component';
import { TableauBordInvestissementComponent } from './components/tableau-bord-investissement/tableau-bord-investissement.component';
import { AvisComponent } from './components/avis/avis.component';


const routes: Routes = [
  {path: 'login', component: LoginComponent },
  {path: 'register', component: RegisterComponent , canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN'] }
  },
  {path: 'user-list', component: UserListComponent , canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN'] }
  },
  {
  path: '',
  pathMatch: 'full',
  redirectTo: localStorage.getItem('token') ? '/dashboard' : '/login'
  },
  {path: 'dashboard', component: DashboardComponent},
  {path: 'projet', component: ProjetComponent,  canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN','COORDINATEUR'] }
  },
  {path: 'parametrage', component: ParametrageComponent,  canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN', 'CENTRALE'] }
  },
  {path: 'etat-region', component: EtatRegionComponent,  canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN', 'CENTRALE'] }
  },
  {path: 'tableau-bord', component: TableauBordInvestissementComponent,  canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN', 'CENTRALE'] }
  },
   {path: 'comite-central', component: ComiteCentralComponent,  canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN', 'CENTRALE'] }
  },
  {path: 'avis', component: AvisComponent,  canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN', 'DIRECTEUR'] }
  },
  {path: 'comite-central-suivi', component: ComiteCentralSuiviComponent,  canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN', 'CENTRALE'] }
  }/*,
  {
  path: 'suivi/:id',
  component: ProjetSuiviComponent,  canActivate: [RoleGuard],
    data: { allowedRoles: ['ADMIN', 'CENTRALE','COORDINATEUR', 'DELEGEE'] }
  }*/
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
