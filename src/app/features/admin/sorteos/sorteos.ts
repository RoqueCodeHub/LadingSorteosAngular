import { Component, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

interface Sorteo {
    id: number;
    nombre: string;
    fecha: string;
    premio: string;
    participantes: number;
    estado: 'activo' | 'pendiente' | 'finalizado' | 'cancelado';
}

@Component({
    selector: 'app-sorteos',
    standalone: true,
    imports: [CommonModule, DatePipe],
    templateUrl: './sorteos.html',
    styleUrl: './sorteos.css'
})
export class Sorteos {
    busqueda = signal('');

    sorteos: Sorteo[] = [
        { id: 1, nombre: 'Gran Sorteo Enero',      fecha: '2026-01-15', premio: '$50,000',  participantes: 1240, estado: 'finalizado' },
        { id: 2, nombre: 'Sorteo Amor y Amistad',  fecha: '2026-02-14', premio: '$25,000',  participantes: 980,  estado: 'finalizado' },
        { id: 3, nombre: 'Sorteo Marzo',            fecha: '2026-03-15', premio: '$75,000',  participantes: 320,  estado: 'activo'     },
        { id: 4, nombre: 'Sorteo Semana Santa',     fecha: '2026-04-05', premio: '$40,000',  participantes: 85,   estado: 'pendiente'  },
        { id: 5, nombre: 'Gran Sorteo Anual 2026',  fecha: '2026-12-31', premio: '$200,000', participantes: 45,   estado: 'pendiente'  },
        { id: 6, nombre: 'Sorteo Especial',         fecha: '2026-01-30', premio: '$15,000',  participantes: 500,  estado: 'cancelado'  },
    ];

    get sorteosFiltrados(): Sorteo[] {
        const q = this.busqueda().toLowerCase();
        if (!q) return this.sorteos;
        return this.sorteos.filter(s =>
            s.nombre.toLowerCase().includes(q) ||
            s.estado.toLowerCase().includes(q) ||
            s.premio.toLowerCase().includes(q)
        );
    }

    get totalActivos(): number     { return this.sorteos.filter(s => s.estado === 'activo').length; }
    get totalPendientes(): number  { return this.sorteos.filter(s => s.estado === 'pendiente').length; }
    get totalFinalizados(): number { return this.sorteos.filter(s => s.estado === 'finalizado').length; }

    get totalParticipantes(): number {
        return this.sorteos.reduce((acc, s) => acc + s.participantes, 0);
    }

    onBuscar(event: Event): void {
        this.busqueda.set((event.target as HTMLInputElement).value);
    }
}
