import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class SidebarService {

    // Usamos un Signal para manejar el estado (fácil de leer desde el HTML)
    public collapsed = signal<boolean>(false);

    constructor() { }

    // ESTE ES EL MÉTODO QUE TE FALTA:
    toggleSidebar() {
        this.collapsed.set(!this.collapsed());
    }

    // Opcional: Métodos para forzar estados específicos
    closeSidebar() {
        this.collapsed.set(true);
    }

    openSidebar() {
        this.collapsed.set(false);
    }
}