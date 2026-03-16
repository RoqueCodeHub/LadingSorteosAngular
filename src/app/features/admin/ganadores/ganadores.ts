import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

// ── Respuesta de búsqueda por DNI ─────────────────────────
interface BuscarResponse {
    usuario: {
        id: number;
        nombres: string;
        apellidos: string;
        numero_documento: string;
        correo: string;
    };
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

// ── Lista de ganadores ─────────────────────────────────────
interface GanadorApi {
    id: number;
    // Campos que devuelve el backend
    nombres?: string;
    sorteo_title?: string;
    premio?: string;
    created_at?: string;
    // Campos legacy / alternativos
    name?: string;
    prize?: string;
    sorteo_id?: number;
    usuario_id?: number;
    raffle?: { id: number; title: string };
    ticket_number?: string;
    ticket_ganador?: string;
    draw_date?: string;
    photo_url?: string;
    imagen?: string;
    is_active?: boolean;
    activo?: boolean;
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
    selector: 'app-admin-ganadores',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './ganadores.html',
    styleUrl: './ganadores.css'
})
export class AdminGanadores implements OnInit {
    private fb    = inject(FormBuilder);
    private http  = inject(HttpClient);
    private toast = inject(ToastService);

    readonly apiUrl = `${environment.apiUrl}/admin/ganadores`;

    // ── Tabla ──────────────────────────────────────────────
    busqueda            = signal('');
    isLoading           = signal(false);
    isSaving            = signal(false);
    isDeleting          = signal(false);
    isModalOpen         = signal(false);
    editandoId          = signal<number | null>(null);
    confirmDeleteId     = signal<number | null>(null);
    confirmDeleteNombre = signal('');
    fieldErrors         = signal<Record<string, string[]>>({});

    ganadores:          GanadorFila[]               = [];
    ganadoresRaw:       GanadorApi[]                = [];
    sorteosDisponibles: { id: number; title: string }[] = [];

    // ── Búsqueda por DNI ──────────────────────────────────
    dniQuery        = signal('');
    dniBuscando     = signal(false);
    dniResultado    = signal<BuscarResponse | null>(null);
    dniError        = signal<string | null>(null);

    // Participación seleccionada (cuando tiene varias)
    participacionSel = signal<ParticipacionBuscar | null>(null);

    // ── Imagen ────────────────────────────────────────────
    selectedFile    = signal<File | null>(null);
    currentPhotoUrl = signal('');
    photoPreviewUrl = signal('');

    // ── Propiedades para el template (Alias/Computadas) ──
    pQuery = this.dniQuery;
    pBuscando = this.dniBuscando;

    onPQuery(event: Event): void {
        this.dniQuery.set((event.target as HTMLInputElement).value);
        this.buscarPorDni();
    }

    limpiarBusquedaP(): void {
        this.limpiarBusqueda();
    }

    pDropdownVisible(): boolean {
        return this.dniResultado() !== null && this.participacionSel() === null;
    }

    pResultados(): any[] {
        const res = this.dniResultado();
        if (!res) return [];
        const u = res.usuario;
        return res.participaciones.map(part => ({
            id: part.participacion_id,
            nombre: `${u.nombres} ${u.apellidos}`,
            numero_documento: u.numero_documento,
            raffle: { title: part.sorteo_title },
            tickets: part.tickets,
            rawParticipacion: part
        }));
    }

    seleccionarParticipante(p: any): void {
        this.seleccionarParticipacion(p.rawParticipacion);
    }

    pTickets(): string[] {
        return this.participacionSel()?.tickets || [];
    }

    get sorteos(): { id: number; title: string }[] {
        return this.sorteosDisponibles;
    }

    ganadorForm: FormGroup = this.fb.group({
        usuario_id:     [null, [Validators.required]],
        name:           [{value: '', disabled: true}, [Validators.required]],
        sorteo_id:      [null],
        raffle_id:      [null, [Validators.required]],
        ticket_number:  ['', [Validators.required]],
        ticket_ganador: [''],
        prize:          ['', [Validators.required]],
        premio:         [''],
        draw_date:      ['', [Validators.required]],
        is_active:      [true],
        activo:         [true],
    });

    ngOnInit(): void {
        this.cargarGanadores();
        this.cargarSorteos();
    }

    private cargarSorteos(): void {
        this.http
            .get<{ data: { id: number; title: string }[] }>(
                `${environment.apiUrl}/admin/raffles`,
                { params: { per_page: '100' } }
            )
            .subscribe({ next: (r) => this.sorteosDisponibles = r.data ?? [] });
    }

    // ── Carga tabla ───────────────────────────────────────
    cargarGanadores(): void {
        this.isLoading.set(true);
        this.http.get<{ data: GanadorApi[] }>(this.apiUrl).subscribe({
            next: (res) => {
                this.ganadoresRaw = res.data ?? (res as unknown as GanadorApi[]);
                this.ganadores    = this.ganadoresRaw.map(g => this.mapear(g));
                this.isLoading.set(false);
            },
            error: (err) => {
                this.toast.httpError(err);
                this.isLoading.set(false);
            }
        });
    }

    get ganadoresFiltrados(): GanadorFila[] {
        const q = this.busqueda().toLowerCase();
        if (!q) return this.ganadores;
        return this.ganadores.filter(g =>
            g.nombre.toLowerCase().includes(q) ||
            g.premio.toLowerCase().includes(q)  ||
            g.sorteo.toLowerCase().includes(q)  ||
            g.ticket.toLowerCase().includes(q)
        );
    }

    get totalActivos():   number { return this.ganadores.filter(g => g.activo).length; }
    get totalInactivos(): number { return this.ganadores.filter(g => !g.activo).length; }

    onBuscar(event: Event): void {
        this.busqueda.set((event.target as HTMLInputElement).value);
    }

    fe(campo: string): string {
        return this.fieldErrors()[campo]?.[0] ?? '';
    }

    // ── Búsqueda por DNI ──────────────────────────────────
    buscarPorDni(): void {
        const dni = this.dniQuery().trim();
        if (!dni) return;

        this.dniBuscando.set(true);
        this.dniError.set(null);
        this.dniResultado.set(null);
        this.participacionSel.set(null);
        this.ganadorForm.patchValue({ usuario_id: null, sorteo_id: null, ticket_ganador: '' });

        this.http
            .get<BuscarResponse>(`${this.apiUrl}/buscar-participante`, { params: { dni } })
            .subscribe({
                next: (res) => {
                    this.dniBuscando.set(false);
                    this.dniResultado.set(res);

                    // Auto-seleccionar si solo hay una participación
                    if (res.participaciones.length === 1) {
                        this.seleccionarParticipacion(res.participaciones[0]);
                    } else {
                        // Reseteamos si había varias (el dropdown se muestra)
                        this.participacionSel.set(null);
                    }
                    this.ganadorForm.patchValue({ 
                        usuario_id: res.usuario.id,
                        name: `${res.usuario.nombres} ${res.usuario.apellidos}`
                    });
                },
                error: (err) => {
                    this.dniBuscando.set(false);
                    if (err.status === 404) {
                        this.dniError.set('No se encontró ningún participante con ese DNI.');
                    } else {
                        this.dniError.set('Error al buscar. Intenta de nuevo.');
                    }
                }
            });
    }

    seleccionarParticipacion(p: ParticipacionBuscar): void {
        this.participacionSel.set(p);
        this.ganadorForm.patchValue({
            sorteo_id:      p.sorteo_id,
            raffle_id:      p.sorteo_id,
            ticket_ganador: '',
            ticket_number:  '',
        });
    }

    seleccionarTicket(ticket: string): void {
        this.ganadorForm.patchValue({ ticket_ganador: ticket, ticket_number: ticket });
    }

    limpiarBusqueda(): void {
        this.dniQuery.set('');
        this.dniResultado.set(null);
        this.dniError.set(null);
        this.participacionSel.set(null);
        this.ganadorForm.patchValue({ usuario_id: null, name: '', sorteo_id: null, raffle_id: null, ticket_ganador: '', ticket_number: '' });
    }

    onDniKeydown(event: KeyboardEvent): void {
        if (event.key === 'Enter') this.buscarPorDni();
    }

    // ── Imagen ────────────────────────────────────────────
    onFileChange(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file  = input.files?.[0] ?? null;

        if (file && file.size > 20 * 1024 * 1024) {
            this.toast.error('La imagen no puede superar los 20 MB.');
            input.value = '';
            return;
        }

        this.selectedFile.set(file);
        if (file) {
            const reader = new FileReader();
            reader.onload = () => this.photoPreviewUrl.set(reader.result as string);
            reader.readAsDataURL(file);
        } else {
            this.photoPreviewUrl.set('');
        }
    }

    // ── Crear ─────────────────────────────────────────────
    abrirModal(): void {
        this.editandoId.set(null);
        this.fieldErrors.set({});
        this.ganadorForm.reset({ activo: true });
        this.selectedFile.set(null);
        this.currentPhotoUrl.set('');
        this.photoPreviewUrl.set('');
        this.limpiarBusqueda();
        this.isModalOpen.set(true);
    }

    // ── Editar ────────────────────────────────────────────
    abrirModalEditar(id: number): void {
        const raw = this.ganadoresRaw.find(g => g.id === id);
        if (!raw) return;

        this.editandoId.set(id);
        this.fieldErrors.set({});
        this.selectedFile.set(null);
        this.photoPreviewUrl.set('');
        this.currentPhotoUrl.set(this.storageUrl(raw.photo_url ?? raw.imagen ?? ''));
        this.limpiarBusqueda();

        this.ganadorForm.setValue({
            usuario_id:     raw.usuario_id  ?? null,
            name:           raw.nombres ?? raw.name ?? '',
            sorteo_id:      raw.sorteo_id ?? raw.raffle?.id ?? null,
            raffle_id:      raw.sorteo_id ?? raw.raffle?.id ?? null,
            ticket_ganador: raw.ticket_ganador ?? raw.ticket_number ?? '',
            ticket_number:  raw.ticket_ganador ?? raw.ticket_number ?? '',
            premio:         raw.premio ?? raw.prize ?? '',
            prize:          raw.premio ?? raw.prize ?? '',
            draw_date:      raw.created_at ?? raw.draw_date ?? '',
            activo:         raw.activo ?? raw.is_active ?? true,
            is_active:      raw.activo ?? raw.is_active ?? true,
        });
        this.isModalOpen.set(true);
    }

    cerrarModal(): void {
        this.isModalOpen.set(false);
        this.editandoId.set(null);
        this.fieldErrors.set({});
        this.limpiarBusqueda();
    }

    guardarGanador(): void {
        if (this.ganadorForm.invalid) {
            this.ganadorForm.markAllAsTouched();
            return;
        }

        this.isSaving.set(true);
        this.fieldErrors.set({});

        const v  = this.ganadorForm.value;
        const fd = new FormData();
        fd.append('usuario_id',     String(v.usuario_id ?? this.ganadorForm.get('usuario_id')?.value));
        fd.append('sorteo_id',      String(v.raffle_id ?? v.sorteo_id));
        fd.append('ticket_ganador', v.ticket_number ?? v.ticket_ganador);
        fd.append('premio',         v.prize ?? v.premio);
        fd.append('activo',         v.is_active || v.activo ? '1' : '0');
        if (v.draw_date) {
            fd.append('draw_date', v.draw_date);
        }
        if (this.selectedFile()) fd.append('imagen', this.selectedFile()!);

        const id   = this.editandoId();
        const req$ = id
            ? (fd.append('_method', 'PUT'), this.http.post<GanadorApi>(`${this.apiUrl}/${id}`, fd))
            : this.http.post<GanadorApi>(this.apiUrl, fd);

        req$.subscribe({
            next: () => {
                this.toast.success(id ? 'Ganador actualizado correctamente.' : 'Ganador registrado correctamente.');
                this.isSaving.set(false);
                this.cerrarModal();
                this.cargarGanadores();
            },
            error: (err) => {
                if (err.status === 422 && err.error?.errors) {
                    this.fieldErrors.set(err.error.errors);
                } else {
                    this.toast.httpError(err);
                }
                this.isSaving.set(false);
            }
        });
    }

    // ── Eliminar ──────────────────────────────────────────
    abrirConfirmDelete(id: number): void {
        const g = this.ganadores.find(x => x.id === id);
        this.confirmDeleteId.set(id);
        this.confirmDeleteNombre.set(g?.nombre ?? '');
    }

    cancelarEliminar(): void { this.confirmDeleteId.set(null); }

    confirmarEliminar(): void {
        const id = this.confirmDeleteId();
        if (!id) return;

        this.isDeleting.set(true);
        this.http.delete(`${this.apiUrl}/${id}`).subscribe({
            next: () => {
                const nombre = this.confirmDeleteNombre();
                this.ganadoresRaw = this.ganadoresRaw.filter(g => g.id !== id);
                this.ganadores    = this.ganadores.filter(g => g.id !== id);
                this.isDeleting.set(false);
                this.confirmDeleteId.set(null);
                this.toast.success(`Ganador "${nombre}" eliminado.`);
            },
            error: (err) => {
                this.toast.httpError(err);
                this.isDeleting.set(false);
                this.confirmDeleteId.set(null);
            }
        });
    }

    // ── Helpers ───────────────────────────────────────────
    private mapear(g: GanadorApi): GanadorFila {
        return {
            id:     g.id,
            nombre: g.nombres ?? g.name ?? '',
            premio: g.premio  ?? g.prize ?? '',
            sorteo: g.sorteo_title ?? g.raffle?.title ?? '',
            ticket: g.ticket_ganador ?? g.ticket_number ?? '',
            fecha:  g.created_at ?? g.draw_date ?? '',
            activo: g.activo ?? g.is_active ?? false,
        };
    }

    private storageUrl(path: string): string {
        if (!path) return '';
        if (path.startsWith('http')) return path;
        const base = environment.apiUrl.replace(/\/api\/v\d+.*$/, '');
        return `${base}${path}`;
    }
}
