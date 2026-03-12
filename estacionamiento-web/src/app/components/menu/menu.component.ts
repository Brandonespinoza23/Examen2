import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
selector: 'app-menu',
standalone: true,
imports: [RouterModule, CommonModule],
templateUrl: './menu.component.html',
styleUrls: ['./menu.component.css']
})
export class MenuComponent {
  constructor(private router: Router) {}

  getUsuario(): string {
    const userJson = localStorage.getItem('usuario');
    if (userJson) {
      const user = JSON.parse(userJson);
      return user.usuario || 'Invitado';
    }
    return '';
  }

  showMenu(): boolean {
    return this.router.url !== '/';
  }

  logout() {
    localStorage.removeItem('usuario');
    this.router.navigate(['/']);
  }
}