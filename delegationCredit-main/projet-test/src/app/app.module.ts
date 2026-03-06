import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
// import ngx-translate and the http loader
import {TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {TranslateHttpLoader} from '@ngx-translate/http-loader';
import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SidenavComponent } from './components/sidenav/sidenav.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { BodyComponent } from './components/body/body.component';

import {MatInputModule} from "@angular/material/input"
import {MatSelectModule} from "@angular/material/select"
import {MatAutocompleteModule} from "@angular/material/autocomplete"
import {MatToolbarModule} from "@angular/material/toolbar"
import {MatMenuModule} from "@angular/material/menu"
import {MatIconModule} from "@angular/material/icon"
import {MatButtonModule} from "@angular/material/button"
import {MatBadgeModule} from "@angular/material/badge"
import {MatSidenavModule} from "@angular/material/sidenav"
import {MatListModule} from "@angular/material/list"
import {MatCardModule} from "@angular/material/card"
import {MatSliderModule} from "@angular/material/slider"
import {MatTableModule} from "@angular/material/table"
import {MatPaginatorIntl, MatPaginatorModule} from "@angular/material/paginator"
import {MatSortModule} from "@angular/material/sort"
import {MatDatepickerModule} from "@angular/material/datepicker"
import {MatNativeDateModule} from "@angular/material/core"
import {MatRadioModule} from "@angular/material/radio"
import {MatCheckboxModule} from "@angular/material/checkbox"
import {MatDialogModule} from "@angular/material/dialog";
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {MatStepperModule} from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ToastrModule } from 'ngx-toastr';
import { ConfirmationDialogComponent } from './components/confirmation-dialog/confirmation-dialog.component';
import { SublevelMenuComponent } from './components/sidenav/sublevel-menu.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NgChartsModule } from 'ng2-charts';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { JwtInterceptor } from './interceptors/jwt.interceptor';
import { HeaderComponent } from './components/header/header.component';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { UserListComponent } from './components/user-list/user-list.component';
import { MatTabsModule } from '@angular/material/tabs';
import { CustomMatPaginatorIntl } from './services/custom-mat-paginator-intl';
import { ProjetComponent } from './components/projet-propose/projet/projet.component';
import { DialogAjoutProjetComponent } from './components/projet-propose/dialog-ajout-projet/dialog-ajout-projet.component';
import { ComiteCentralComponent } from './components/comite-central/comite-central.component';
import { ModifierCentralDialogComponent } from './components/modifier-central-dialog/modifier-central-dialog.component';
import { ComiteCentralSuiviComponent } from './components/comite-central-suivi/comite-central-suivi.component';
import { ProjetSuiviComponent } from './components/projet-propose/projet-suivi/projet-suivi.component';
import { ValidationDialogComponent } from './components/validation-dialog/validation-dialog.component';
import { FilterRubriquesPipe } from './pipes/filter-rubriques.pipe';
import { ParametrageComponent } from './components/parametrage/parametrage.component';
import { EtatRegionComponent } from './components/etat-region/etat-region.component';
import { TableauBordInvestissementComponent } from './components/tableau-bord-investissement/tableau-bord-investissement.component';
import { AvisComponent } from './components/avis/avis.component';
import { AjouterAvisComponent } from './components/ajouter-avis/ajouter-avis.component';

@NgModule({
  declarations: [
    AppComponent,
    SidenavComponent,
    DashboardComponent,
    DialogAjoutProjetComponent,
    BodyComponent,
    ConfirmationDialogComponent,
    SublevelMenuComponent,
    RegisterComponent,
    LoginComponent,
    HeaderComponent,
    UserListComponent,
    ProjetComponent,
    ComiteCentralComponent,
    ModifierCentralDialogComponent,
    ComiteCentralSuiviComponent,
    ProjetSuiviComponent,
    ValidationDialogComponent,
    FilterRubriquesPipe,
    ParametrageComponent,
    EtatRegionComponent,
    TableauBordInvestissementComponent,
    AvisComponent,
    AjouterAvisComponent,

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    MatSnackBarModule,
    MatSlideToggleModule,
    MatInputModule,
    MatSelectModule,
    MatAutocompleteModule,
    MatToolbarModule,
    MatMenuModule,
    MatIconModule,
    MatTabsModule,
    MatButtonModule,
    MatBadgeModule,
    MatSidenavModule,
    MatListModule,
    MatCardModule,
    MatSliderModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatRadioModule,
    MatCheckboxModule,
    MatDialogModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule,
    MatStepperModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTooltipModule,
    NgChartsModule,
    ToastrModule.forRoot({
      positionClass: 'toast-top-left',
      timeOut: 3000,
      preventDuplicates: true,
    }),
    TranslateModule.forRoot({
      defaultLanguage: 'fr',
      loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient]
      }   
  }), 
  ],
  providers: [provideHttpClient(withInterceptorsFromDi()),
  {
    provide: HTTP_INTERCEPTORS,
    useClass: JwtInterceptor,
    multi: true
  },
   { provide: MatPaginatorIntl, useClass: CustomMatPaginatorIntl }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
export function HttpLoaderFactory(http: HttpClient): TranslateHttpLoader {
  return new TranslateHttpLoader(http, '/assets/i18n/', '.json');
}