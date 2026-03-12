import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  isLogin = true;
  
  // Login Form
  loginData = {
    usuario: '',
    password: ''
  };

  // Register Form
  registerData = {
    nombre: '',
    usuario: '',
    password: '',
    confirmPassword: ''
  };

  errorMsg = '';
  successMsg = '';

  constructor(private http: HttpClient, private router: Router) {}

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.errorMsg = '';
    this.successMsg = '';
  }

  onLogin() {
    this.errorMsg = '';
    this.http.post('http://localhost:3000/api/usuarios/login', this.loginData)
      .subscribe({
        next: (res: any) => {
          console.log('Login exitoso', res);
          localStorage.setItem('usuario', JSON.stringify(res.usuario));
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.errorMsg = err.error?.error || 'Error al iniciar sesión';
        }
      });
  }

  onRegister() {
    this.errorMsg = '';
    this.successMsg = '';

    if (this.registerData.password !== this.registerData.confirmPassword) {
      this.errorMsg = 'Las contraseñas no coinciden';
      return;
    }

    this.http.post('http://localhost:3000/api/usuarios/registrar', this.registerData)
      .subscribe({
        next: (res: any) => {
          this.successMsg = '¡Cuenta creada! Ahora puedes iniciar sesión.';
          this.isLogin = true;
          this.loginData.usuario = this.registerData.usuario;
          // Clear register form
          this.registerData = { nombre: '', usuario: '', password: '', confirmPassword: '' };
        },
        error: (err) => {
          this.errorMsg = err.error?.error || 'Error al registrar usuario';
        }
      });
  }
}
