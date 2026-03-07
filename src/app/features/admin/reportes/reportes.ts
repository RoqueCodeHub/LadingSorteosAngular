import { Component, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

interface Reporte {
    id: number;
    tipo: string;
    descripcion: string;
    fecha: string;
    generado_por: string;
    estado: 'completado' | 'procesando' | 'error';
}

@Component({
    selector: 'app-reportes',
    standalone: true,
    imports: [CommonModule, DatePipe],
    templateUrl: './reportes.html',
    styleUrl: './reportes.css'
})
export class Reportes {
    busqueda = signal('');

    reportes: Reporte[] = [
        { id: 1, tipo: 'Ventas',    descripcion: 'Reporte mensual de ventas — Enero 2026',    fecha: '2026-01-31', generado_por: 'Sistema',           estado: 'completado' },
        { id: 2, tipo: 'Usuarios',  descripcion: 'Nuevos registros — Febrero 2026',            fecha: '2026-02-15', generado_por: 'Super Administrador', estado: 'completado' },
        { id: 3, tipo: 'Sorteos',   descripcion: 'Resultados del Sorteo #001',                 fecha: '2026-02-20', generado_por: 'Super Administrador', estado: 'completado' },
        { id: 4, tipo: 'Finanzas',  descripcion: 'Reporte financiero mensual — Febrero 2026',  fecha: '2026-02-28', generado_por: 'Sistema',           estado: 'procesando' },
        { id: 5, tipo: 'Sorteos',   descripcion: 'Participantes inscritos — Sorteo Marzo',     fecha: '2026-02-28', generado_por: 'Super Administrador', estado: 'completado' },
        { id: 6, tipo: 'Usuarios',  descripcion: 'Usuarios inactivos Q1 2026',                 fecha: '2026-02-27', generado_por: 'Sistema',           estado: 'error'      },
    ];

    get reportesFiltrados(): Reporte[] {
        const q = this.busqueda().toLowerCase();
        if (!q) return this.reportes;
        return this.reportes.filter(r =>
            r.tipo.toLowerCase().includes(q) ||
            r.descripcion.toLowerCase().includes(q) ||
            r.generado_por.toLowerCase().includes(q)
        );
    }

    get totalCompletados(): number { return this.reportes.filter(r => r.estado === 'completado').length; }
    get totalProcesando(): number  { return this.reportes.filter(r => r.estado === 'procesando').length; }
    get totalErrores(): number     { return this.reportes.filter(r => r.estado === 'error').length; }

    onBuscar(event: Event): void {
        this.busqueda.set((event.target as HTMLInputElement).value);
    }
}
