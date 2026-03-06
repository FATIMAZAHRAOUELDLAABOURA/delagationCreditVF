import { Component, HostListener, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  lang: string = 'ar';
  @Input() collapsed = false;
  @Input() screenWidth = 0;

  showMenu = false;
  userName = 'Utilisateur';

  constructor(
    private translate: TranslateService,
    private authService: AuthService,
    private router: Router
  ) {
    this.lang = localStorage.getItem('language') || 'ar';
    this.translate.use(this.lang);
    this.setLanguageDirection(this.lang);
  }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.userName = user.email;
    }
  }

@HostListener('window:resize')
onResize() {
  this.screenWidth = window.innerWidth;
}


  getHeadClass(): string {
    if (this.collapsed && this.screenWidth > 768) return 'head-trimmed';
    if (this.collapsed && this.screenWidth <= 768) return 'head-md-screen';
    return '';
  }

  toggleMenu() {
    this.showMenu = !this.showMenu;
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  changeLanguage() {
    this.lang = this.lang === 'fr' ? 'ar' : 'fr';
    localStorage.setItem('language', this.lang);
    window.location.reload();
  }

  setLanguageDirection(lang: string) {
    document.body.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  }
}
