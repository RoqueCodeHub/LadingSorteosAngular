import { Component, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

interface Usuario {
    id: number;
    nombre: string;
    email: string;
    activo: boolean;
    rol: string;
    created_at: string;
}

@Component({
    selector: 'app-usuarios',
    standalone: true,
    imports: [CommonModule, DatePipe],
    templateUrl: './usuarios.html',
    styleUrl: './usuarios.css'
})
export class Usuarios {
    busqueda = signal('');

    usuarios: Usuario[] = [
        { id: 1, nombre: 'Super Administrador', email: 'superadmin@sorteos.com', activo: true,  rol: 'Admin',    created_at: '2026-01-24T06:02:17.000Z' },
        { id: 2, nombre: 'María García',         email: 'maria@sorteos.com',      activo: true,  rol: 'Operador', created_at: '2026-02-01T09:15:00.000Z' },
        { id: 3, nombre: 'Carlos López',          email: 'carlos@sorteos.com',     activo: false, rol: 'Operador', created_at: '2026-02-10T14:30:00.000Z' },
        { id: 4, nombre: 'Ana Martínez',          email: 'ana@sorteos.com',        activo: true,  rol: 'Visor',    created_at: '2026-02-15T08:00:00.000Z' },
        { id: 5, nombre: 'Roberto Silva',         email: 'roberto@sorteos.com',    activo: true,  rol: 'Visor',    created_at: '2026-02-20T11:45:00.000Z' },
    ];

    get usuariosFiltrados(): Usuario[] {
        const q = this.busqueda().toLowerCase();
        if (!q) return this.usuarios;
        return this.usuarios.filter(u =>
            u.nombre.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.rol.toLowerCase().includes(q)
        );
    }

    get totalActivos(): number {
        return this.usuarios.filter(u => u.activo).length;
    }

    get totalInactivos(): number {
        return this.usuarios.filter(u => !u.activo).length;
    }

    onBuscar(event: Event): void {
        this.busqueda.set((event.target as HTMLInputElement).value);
    }
}
