import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  constructor(private fb: FormBuilder, private toastr: ToastrService,private authService: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }
  onSubmit() {
    if (this.loginForm.valid) {
      this.authService.login(this.loginForm.value).subscribe({
        next: (res: any) => {
          // Ici, on extrait les données utiles
          const token = res.token;
          const role = this.authService.extractRoleFromToken(token);
          const email = this.authService.extractEmailFromToken(token);
          // 💾 Sauvegarder les infos dans le localStorage
          localStorage.setItem('user', JSON.stringify({ email, role }));
          localStorage.setItem('token', token);
    
          //alert('Connexion réussie');
    
          // 🔁 Redirection selon le rôle ou vers un dashboard
         
    switch (role) {
      case 'ADMIN':
        this.router.navigate(['/dashboard']);
        break;
      case 'CENTRALE':
        this.router.navigate(['/dashboard']);
        break;
      case 'DIRECTEUR':
        this.router.navigate(['/dashboard']);
        break;
      case 'COORDINATEUR':
        this.router.navigate(['/dashboard']);
        break;
      case 'DELEGEE':
        this.router.navigate(['/dashboard']);
        break;
      case 'PRESIDENT':
        this.router.navigate(['/dashboard']);
        break;
      default:
        this.router.navigate(['/login']);
    }
        },
        error: () => {
          this.toastr.error('خطأ في الاتصال', 'خطأ');        }
      });
    }
  }
}
