import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface ReporteRow {
    id: number;
    usuario: string;
    documento: string;
    sorteo: string;
    monto: number;
    cantidad_tickets: number;
    metodo: string;
    fecha: string;
    estado: string;
}

// Interfaz actualizada con los nuevos campos
interface ClienteRow {
    id: number;
    nombres: string;
    apellidos: string;
    documento: string;
    correo: string;
    celular: string;
    departamento: string;
    provincia: string;
    distrito: string;
    fecha_registro: string;
}

@Component({
    selector: 'app-reportes',
    standalone: true,
    imports: [CommonModule, DatePipe, DecimalPipe, FormsModule],
    templateUrl: './reportes.html',
    styleUrl: './reportes.css'
})
export class Reportes implements OnInit {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    vistaActual = signal<'ventas' | 'clientes'>('ventas');

    filtros = { sorteoId: '', estado: '', fechaInicio: '', fechaFin: '', busqueda: '' };
    filtroCliente = { texto: '' };

    sorteosDisponibles = signal<any[]>([]);
    reportes = signal<ReporteRow[]>([]);
    clientes = signal<ClienteRow[]>([]);
    isLoading = signal<boolean>(true);

    totalRecaudado = computed(() => this.reportes().reduce((acc, r) => acc + (Number(r.monto) || 0), 0));
    totalTickets = computed(() => this.reportes().reduce((acc, r) => acc + (Number(r.cantidad_tickets) || 0), 0));

    get clientesFiltrados() {
        const query = this.filtroCliente.texto.toLowerCase();
        if (!query) return this.clientes();

        return this.clientes().filter(c => {
            const nombre = c.nombres ? c.nombres.toLowerCase() : '';
            const apellidos = c.apellidos ? c.apellidos.toLowerCase() : '';
            const doc = c.documento ? c.documento.toLowerCase() : '';
            // Ahora también busca por apellidos
            return nombre.includes(query) || apellidos.includes(query) || doc.includes(query);
        });
    }

    ngOnInit() {
        this.cargarDatos();
    }

    cargarDatos() {
        this.isLoading.set(true);
        let params = new HttpParams();
        if (this.filtros.sorteoId) params = params.set('sorteoId', this.filtros.sorteoId);
        if (this.filtros.estado) params = params.set('estado', this.filtros.estado);
        if (this.filtros.fechaInicio) params = params.set('fechaInicio', this.filtros.fechaInicio);
        if (this.filtros.fechaFin) params = params.set('fechaFin', this.filtros.fechaFin);
        if (this.filtros.busqueda) params = params.set('busqueda', this.filtros.busqueda);

        this.http.get<{ data: ReporteRow[], sorteos: any[], clientes: ClienteRow[] }>(`${this.apiUrl}/admin/reportes`, { params }).subscribe({
            next: (response) => {
                this.reportes.set(response.data || []);
                this.clientes.set(response.clientes || []);
                if (this.sorteosDisponibles().length === 0 && response.sorteos) {
                    this.sorteosDisponibles.set(response.sorteos);
                }
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error al cargar reportes', err);
                alert('Hubo un problema de conexión con el servidor. Revisa la consola.');
                this.isLoading.set(false);
            }
        });
    }

    aplicarFiltros() { this.cargarDatos(); }
    limpiarFiltros() {
        this.filtros = { sorteoId: '', estado: '', fechaInicio: '', fechaFin: '', busqueda: '' };
        this.cargarDatos();
    }

    exportarDatos() {
        if (this.vistaActual() === 'ventas') {
            if (this.reportes().length === 0) return alert('No hay ventas para exportar.');

            const headers = ['ID', 'Cliente', 'DNI/CE', 'Campaña', 'Monto (S/)', 'Cant. Tickets', 'Método Pago', 'Fecha', 'Estado'];
            const data = this.reportes().map(r => [
                r.id, `"${r.usuario}"`, r.documento, `"${r.sorteo}"`, r.monto, r.cantidad_tickets, `"${r.metodo}"`, r.fecha, r.estado
            ]);
            this.descargarCSV(headers, data, 'Reporte_Ventas');

        } else {
            if (this.clientesFiltrados.length === 0) return alert('No hay clientes para exportar.');

            // Excel actualizado con ubicación y apellidos separados
            const headers = ['ID', 'Nombres', 'Apellidos', 'DNI/CE', 'Correo', 'Celular', 'Departamento', 'Provincia', 'Distrito', 'Fecha de Registro'];
            const data = this.clientesFiltrados.map(c => [
                c.id, `"${c.nombres}"`, `"${c.apellidos}"`, c.documento, c.correo, c.celular, `"${c.departamento}"`, `"${c.provincia}"`, `"${c.distrito}"`, c.fecha_registro
            ]);
            this.descargarCSV(headers, data, 'Directorio_Clientes');
        }
    }

    private descargarCSV(headers: string[], data: any[][], nombreArchivo: string) {
        const csvContent = [headers.join(','), ...data.map(row => row.join(','))].join('\n');
        const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `${nombreArchivo}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}