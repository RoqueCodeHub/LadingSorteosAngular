// src/app/shared/components/header/header.component.ts
import { Component, input, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavLink {
  label: string;
  path: string;
  exact?: boolean;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class HeaderComponent {
  isLoggedIn = input<boolean>(false);
  menuOpen = signal(false);

  toggleMenu() {
    this.menuOpen.update(v => !v);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  // Array de enlaces – aquí defines TODO el menú público
  navLinks: NavLink[] = [
    { label: 'Inicio', path: '/', exact: true },
    { label: 'Eventos', path: '/eventos' },
    { label: 'Registro', path: '/registro' },
    { label: 'Ganadores', path: '/ganadores' },
    { label: 'Consulta de Tickets', path: '/consulta-tickets' },
    { label: 'Contacto', path: '/contacto' },
    // Puedes agregar más fácilmente después:
    // { label: 'Nosotros', path: '/nosotros' },
  ];
}