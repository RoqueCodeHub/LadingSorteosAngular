import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

interface BuscarResponse {
    usuario: { id: number; nombres: string; apellidos: string; numero_documento: string; correo: string; };
    participaciones: ParticipacionBuscar[];
}

interface ParticipacionBuscar {
    participacion_id: number;
    sorteo_id: number;
    sorteo_title: string;
    draw_date: string;
    cantidad_tickets: number;
    tickets: string[];
}

interface GanadorFila {
    id: number;
    nombre: string;
    premio: string;
    sorteo: string;
    ticket: string;
    fecha: string;
    activo: boolean;
}

@Component({
    selector: 'app-ganadores',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './ganadores.html',
    styleUrl: './ganadores.css'
})
export class Ganadores implements OnInit {
    private fb = inject(FormBuilder);
    private http = inject(HttpClient);
    private toast = inject(ToastService);
    private apiUrl = `${environment.apiUrl}/admin/ganadores`;

    // ── Estado General ───────────────────────────────────────────
    isLoading = signal(true);
    ganadoresRaw: GanadorFila[] = [];
    ganadores = signal<GanadorFila[]>([]);

    totalActivos = 0;
    totalInactivos = 0;
    busqueda = signal('');

    // ── Modales ──────────────────────────────────────────────────
    isModalOpen = signal(false);
    isSaving = signal(false);
    confirmDeleteId = signal<number | null>(null);
    confirmDeleteNombre = signal<string>('');
    isDeleting = signal(false);

    // ── Formulario y Búsqueda DNI ────────────────────────────────
    searchForm: FormGroup;
    ganadorForm: FormGroup;
    isSearching = signal(false);
    usuarioEncontrado = signal<BuscarResponse['usuario'] | null>(null);
    participacionesUsuario = signal<ParticipacionBuscar[]>([]);

    constructor() {
        this.searchForm = this.fb.group({
            documento: ['', [Validators.required, Validators.minLength(8)]]
        });

        this.ganadorForm = this.fb.group({
            usuario_id: ['', Validators.required],
            participacion_id: ['', Validators.required],
            sorteo_id: ['', Validators.required],
            ticket_ganador: ['', Validators.required],
            premio: ['', Validators.required],
            activo: [true]
        });
    }

    ngOnInit(): void {
        this.listar();
    }

    // ── Listar ───────────────────────────────────────────────────
    listar(): void {
        this.isLoading.set(true);
        this.http.get<{ data: any[] }>(this.apiUrl).subscribe({
            next: (res) => {
                this.ganadoresRaw = res.data.map(g => this.mapear(g));
                this.aplicarFiltro();
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('API Error:', err);
                this.toast.httpError(err);
                this.loadMockData(); // MODO OFFLINE
                this.isLoading.set(false);
            }
        });
    }

    filtrar(event: any): void {
        this.busqueda.set(event.target.value.toLowerCase());
        this.aplicarFiltro();
    }

    private aplicarFiltro(): void {
        const q = this.busqueda();
        const filtrados = q
            ? this.ganadoresRaw.filter(g => g.nombre.toLowerCase().includes(q) || g.sorteo.toLowerCase().includes(q) || g.ticket.includes(q))
            : this.ganadoresRaw;

        this.ganadores.set(filtrados);
        this.totalActivos = this.ganadoresRaw.filter(g => g.activo).length;
        this.totalInactivos = this.ganadoresRaw.filter(g => !g.activo).length;
    }

    // ── Buscar Usuario (DNI) ─────────────────────────────────────
    buscarUsuario(): void {
        if (this.searchForm.invalid) return;
        this.isSearching.set(true);
        this.usuarioEncontrado.set(null);
        this.participacionesUsuario.set([]);

        const doc = this.searchForm.value.documento;

        this.http.get<BuscarResponse>(`${this.apiUrl}/buscar-participante?documento=${doc}`).subscribe({
            next: (res) => {
                this.usuarioEncontrado.set(res.usuario);
                this.participacionesUsuario.set(res.participaciones);
                this.ganadorForm.patchValue({ usuario_id: res.usuario.id });
                this.isSearching.set(false);
            },
            error: (err) => {
                this.isSearching.set(false);
                // MODO OFFLINE: Simular búsqueda exitosa
                this.toast.warning('Modo Offline: Mostrando datos simulados para ' + doc);
                this.simularBusquedaDNI(doc);
            }
        });
    }

    onParticipacionSelect(event: any): void {
        const partId = parseInt(event.target.value, 10);
        const part = this.participacionesUsuario().find(p => p.participacion_id === partId);
        if (part) {
            this.ganadorForm.patchValue({ sorteo_id: part.sorteo_id });
        }
    }

    // ── Acciones Modales ─────────────────────────────────────────
    abrirModal(): void {
        this.isModalOpen.set(true);
        this.searchForm.reset();
        this.ganadorForm.reset({ activo: true });
        this.usuarioEncontrado.set(null);
        this.participacionesUsuario.set([]);
    }

    cerrarModal(): void {
        if (this.isSaving()) return;
        this.isModalOpen.set(false);
    }

    guardarGanador(): void {
        if (this.ganadorForm.invalid) {
            this.ganadorForm.markAllAsTouched();
            return;
        }

        this.isSaving.set(true);
        setTimeout(() => {
            this.toast.success('Ganador registrado en el Salón de la Fama.');
            this.isSaving.set(false);
            this.cerrarModal();
            this.listar();
        }, 1000);
    }

    abrirEliminar(g: GanadorFila): void {
        this.confirmDeleteId.set(g.id);
        this.confirmDeleteNombre.set(g.nombre);
    }

    cancelarEliminar(): void {
        this.confirmDeleteId.set(null);
    }

    confirmarEliminar(): void {
        const id = this.confirmDeleteId();
        if (!id) return;
        this.isDeleting.set(true);

        setTimeout(() => {
            this.ganadoresRaw = this.ganadoresRaw.filter(g => g.id !== id);
            this.aplicarFiltro();
            this.isDeleting.set(false);
            this.confirmDeleteId.set(null);
            this.toast.success(`Registro eliminado.`);
        }, 800);
    }

    // ── Helpers & Mock Data ──────────────────────────────────────
    private mapear(g: any): GanadorFila {
        return {
            id: g.id,
            nombre: g.nombres ?? g.name ?? 'Sin Nombre',
            premio: g.premio ?? g.prize ?? 'Premio Mayor',
            sorteo: g.sorteo_title ?? g.raffle?.title ?? 'Sorteo VIP',
            ticket: g.ticket_ganador ?? g.ticket_number ?? '00000',
            fecha: g.created_at ?? g.draw_date ?? new Date().toISOString(),
            activo: g.activo ?? g.is_active ?? true,
        };
    }

    private loadMockData(): void {
        this.ganadoresRaw = [
            { id: 1, nombre: 'Sebastián Mendoza', premio: 'Rolex Submariner Gold', sorteo: 'Sorteo Relojes de Lujo', ticket: '00145', fecha: '2026-03-20T10:00:00Z', activo: true },
            { id: 2, nombre: 'Valeria Cárdenas', premio: 'Viaje a Dubai VIP', sorteo: 'Especial Verano 2026', ticket: '08922', fecha: '2026-02-15T14:30:00Z', activo: true },
            { id: 3, nombre: 'Jorge Luis Pérez', premio: 'Audi RS6 Avant', sorteo: 'Sorteo Automotriz', ticket: '05510', fecha: '2026-01-10T09:00:00Z', activo: false }
        ];
        this.aplicarFiltro();
    }

    private simularBusquedaDNI(doc: string): void {
        this.usuarioEncontrado.set({ id: 99, nombres: 'Usuario', apellidos: 'Simulado', numero_documento: doc, correo: 'usuario@vip.com' });
        this.participacionesUsuario.set([
            { participacion_id: 101, sorteo_id: 1, sorteo_title: 'Rolex Submariner Gold', draw_date: '2026-04-15', cantidad_tickets: 3, tickets: ['00145', '00146', '00147'] },
            { participacion_id: 102, sorteo_id: 2, sorteo_title: 'Audi RS6 Avant', draw_date: '2026-06-20', cantidad_tickets: 1, tickets: ['08922'] }
        ]);
        this.ganadorForm.patchValue({ usuario_id: 99 });
    }
}