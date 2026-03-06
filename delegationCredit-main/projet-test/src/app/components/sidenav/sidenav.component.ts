import { Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { navbarData } from './nav-data';
import { animate, animateChild, animation, keyframes, style, transition, trigger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { INavbarData } from './helper';
import { Router } from '@angular/router';

interface SideNavToggle{
  screenWidth: number;
  collapsed:boolean;
}

@Component({
  selector: 'app-sidenav',
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.css'],
  animations:[
    trigger('fadeInOut',[
      transition(':enter',[
        style({opacity: 0}),
          animate('350ms',
            style({opacity: 1})
        )
      ]),
      transition(':leave',[
        style({opacity: 1}),
          animate('350ms',
            style({opacity: 0})
        )
      ])
    ]),
    trigger('rotate',[
      transition(':enter',[
          animate('1000ms',
          keyframes([
            style({transform: 'rotate(0deg)' , offset:'0'}),
            style({transform: 'rotate(2turn)' , offset:'1'})
          ])
        )
      ])
    ])
  ]
})
export class SidenavComponent implements OnInit {
  lang:any = 'fr';
  constructor(private translate: TranslateService,private router: Router){
    //console.log(this.translate.currentLang);
    this.lang = this.translate.currentLang;

  }

  @Output() onToggleSideNav: EventEmitter<SideNavToggle> = new EventEmitter();
  collapsed = false;
  screenWidth: number = 0;
  navData = navbarData;
  multiple: boolean = false;

  @HostListener('window:resize', ['$event'])
  onResize(event: any){
    console.log('Window resized'); 
    this.screenWidth = window.innerWidth;
    if (this.screenWidth <= 768) {
      this.collapsed = false;  
      this.onToggleSideNav.emit({collapsed: this.collapsed, screenWidth:this.screenWidth})

    }
  }
  
  ngOnInit(): void {
    this.screenWidth = window.innerWidth;
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const userRole = userData.role || 'ANONYMOUS';

     // 🔎 Filtrage du menu selon le rôle
  this.navData = navbarData.filter(item =>
    !item.roles || item.roles.includes(userRole)
  );
  }

  toggleCollapse() :void {
    this.collapsed = !this.collapsed;
    this.onToggleSideNav.emit({collapsed: this.collapsed, screenWidth:this.screenWidth})
  }

  closeSidenav() :void {
    this.collapsed = false;
    this.onToggleSideNav.emit({collapsed: this.collapsed, screenWidth:this.screenWidth})

  }

  changeLanguage() {
    if(this.lang=="fr"){
      localStorage.setItem('language' , 'ar');
    }else {
      localStorage.setItem('language' , 'fr');
    }
    window.location.reload();

  } 
  handelClick(item: INavbarData): void{
    if(!this.multiple){
      for(let modelItem of this.navData){
        if(item !== modelItem && modelItem.expanded){
          modelItem.expanded = false;
        }
      }
    }
    item.expanded = !item.expanded;

  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}

