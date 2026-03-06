import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs';

interface SideNavToggle {
  screenWidth: number;
  collapsed: boolean;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'delegation-credit';
  lang: any = 'ar';
  isSideNavCollapsed = false;
  screenWidth = 0;
  showLayout = false;

  constructor(private translate: TranslateService, private router: Router) {
      this.lang ='ar';
      console.log('constructor called with lang:', this.lang);
      this.translate.use(this.lang);
      this.setLanguageDirection(this.lang);
  }

  ngOnInit(): void {
    this.setLanguageDirection(localStorage.getItem('language') || this.translate.defaultLang);

    // ✅ Initialisation immédiate du layout (corrige le bug d'affichage sur /login)
    const token = localStorage.getItem('token');
    const currentUrl = this.router.url;
    this.showLayout = !!token && !(currentUrl === '/login' || currentUrl === '/register');

    // ✅ Mise à jour à chaque changement de route
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const token = localStorage.getItem('token');
        const url = event.url;
        this.showLayout = !!token && !(url === '/login' || url === '/register');
      });

    // ✅ Redirection automatique si déjà connecté et essaye d'aller sur login/register
    if (token && (currentUrl === '/login' || currentUrl === '/register')) {
      this.router.navigate(['/dashboard']);
    }

     // 🔹 Écoute des événements de storage pour la déconnexion multi-onglets
  window.addEventListener('storage', (event) => {
    if (event.key === 'logout') {
      console.log('Déconnexion détectée dans un autre onglet');
      localStorage.removeItem('token'); // Juste pour être sûr
      this.router.navigate(['/login']);
    }
  });
  }

  get isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  onToggleSideNav(data: SideNavToggle): void {
    this.screenWidth = data.screenWidth;
    this.isSideNavCollapsed = data.collapsed;
    console.log('Side nav collapsed:', this.isSideNavCollapsed);
    console.log('Screen width:', this.screenWidth);
  }

  setLanguageDirection(lang: string): void {
    //console.log('setLanguageDirection is called with lang:', lang);
    if (lang === 'ar') {
      document.body.setAttribute('dir', 'rtl');
      //console.log('Direction set to RTL');
    } else {
      document.body.setAttribute('dir', 'ltr');
      //console.log('Direction set to LTR');
    }
  }
}
