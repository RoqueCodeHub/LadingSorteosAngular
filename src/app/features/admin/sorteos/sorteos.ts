import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

interface SorteoApi {
    id: number;
    title: string;
    description: string;
    image_url: string;
    ticket_price: string;
    total_tickets: number;
    draw_date: string;
    status: 'active' | 'pending' | 'finished' | 'cancelled';
    sold_tickets?: number;
}

interface SorteoFila {
    id: number;
    nombre: string;
    fecha: string;
    precio: string;
    totalTickets: number;
    participantes: number;
    estado: 'active' | 'pending' | 'finished' | 'cancelled';
}

@Component({
    selector: 'app-sorteos',
    standalone: true,
    imports: [CommonModule, DatePipe, ReactiveFormsModule],
    templateUrl: './sorteos.html',
    styleUrl: './sorteos.css'
})
export class Sorteos implements OnInit {
    private fb    = inject(FormBuilder);
    private http  = inject(HttpClient);
    private toast = inject(ToastService);

    readonly apiUrl = `${environment.apiUrl}/admin/raffles`;

    busqueda            = signal('');
    isModalOpen         = signal(false);
    isLoading           = signal(false);
    isSaving            = signal(false);
    isDeleting          = signal(false);
    editandoId          = signal<number | null>(null);
    confirmDeleteId     = signal<number | null>(null);
    confirmDeleteNombre = signal('');

    // Errores por campo (422)
    fieldErrors = signal<Record<string, string[]>>({});

    // Imagen
    selectedFile    = signal<File | null>(null);
    currentImageUrl = signal('');
    imagePreviewUrl = signal('');

    sorteoForm: FormGroup = this.fb.group({
        title:        ['', [Validators.required, Validators.minLength(3)]],
        description:  ['', [Validators.required]],
        ticket_price: [0,  [Validators.required, Validators.min(0)]],
        total_tickets:[1,  [Validators.required, Validators.min(1)]],
        draw_date:    ['', [Validators.required]],
        status:       ['pending', [Validators.required]]
    });

    sorteos:    SorteoFila[] = [];
    sorteosRaw: SorteoApi[]  = [];

    ngOnInit(): void {
        this.cargarSorteos();
    }

    cargarSorteos(): void {
        this.isLoading.set(true);

        this.http.get<{ data: SorteoApi[] }>(this.apiUrl).subscribe({
            next: (res) => {
                this.sorteosRaw = (res.data ?? res as unknown as SorteoApi[]);
                this.sorteos    = this.sorteosRaw.map(s => this.mapear(s));
                this.isLoading.set(false);
            },
            error: (err) => {
                this.toast.httpError(err);
                this.isLoading.set(false);
            }
        });
    }

    get sorteosFiltrados(): SorteoFila[] {
        const q = this.busqueda().toLowerCase();
        if (!q) return this.sorteos;
        return this.sorteos.filter(s =>
            s.nombre.toLowerCase().includes(q) ||
            s.estado.toLowerCase().includes(q) ||
            s.precio.toLowerCase().includes(q)
        );
    }

    get totalActivos():     number { return this.sorteos.filter(s => s.estado === 'active').length; }
    get totalPendientes():  number { return this.sorteos.filter(s => s.estado === 'pending').length; }
    get totalFinalizados(): number { return this.sorteos.filter(s => s.estado === 'finished').length; }
    get totalParticipantes(): number {
        return this.sorteos.reduce((acc, s) => acc + s.participantes, 0);
    }

    onBuscar(event: Event): void {
        this.busqueda.set((event.target as HTMLInputElement).value);
    }

    /** Devuelve el primer error del backend para un campo dado */
    fe(campo: string): string {
        return this.fieldErrors()[campo]?.[0] ?? '';
    }

    // ── Imagen ───────────────────────────────────────────────────
    onFileChange(event: Event): void {
        const file = (event.target as HTMLInputElement).files?.[0] ?? null;
        this.selectedFile.set(file);
        if (file) {
            const reader = new FileReader();
            reader.onload = () => this.imagePreviewUrl.set(reader.result as string);
            reader.readAsDataURL(file);
        } else {
            this.imagePreviewUrl.set('');
        }
    }

    // ── Crear ────────────────────────────────────────────────────
    abrirModal(): void {
        this.editandoId.set(null);
        this.fieldErrors.set({});
        this.sorteoForm.reset({ status: 'pending', ticket_price: 0, total_tickets: 1 });
        this.selectedFile.set(null);
        this.currentImageUrl.set('');
        this.imagePreviewUrl.set('');
        this.isModalOpen.set(true);
    }

    // ── Editar ───────────────────────────────────────────────────
    abrirModalEditar(id: number): void {
        const raw = this.sorteosRaw.find(s => s.id === id);
        if (!raw) return;

        this.editandoId.set(id);
        this.fieldErrors.set({});
        this.selectedFile.set(null);
        this.imagePreviewUrl.set('');
        this.currentImageUrl.set(raw.image_url ?? '');

        this.sorteoForm.setValue({
            title:        raw.title,
            description:  raw.description,
            ticket_price: parseFloat(raw.ticket_price),
            total_tickets:raw.total_tickets,
            draw_date:    this.formatDateForInput(raw.draw_date),
            status:       raw.status,
        });
        this.isModalOpen.set(true);
    }

    cerrarModal(): void {
        this.isModalOpen.set(false);
        this.editandoId.set(null);
        this.fieldErrors.set({});
    }

    guardarSorteo(): void {
        if (this.sorteoForm.invalid) {
            this.sorteoForm.markAllAsTouched();
            return;
        }

        const id = this.editandoId();

        if (!id && !this.selectedFile()) {
            this.toast.warning('Debes seleccionar una imagen para el sorteo.');
            return;
        }

        this.isSaving.set(true);
        this.fieldErrors.set({});

        const v  = this.sorteoForm.value;
        const fd = new FormData();
        fd.append('title',         v.title);
        fd.append('description',   v.description);
        fd.append('ticket_price',  String(v.ticket_price));
        fd.append('total_tickets', String(v.total_tickets));
        fd.append('draw_date',     v.draw_date);
        fd.append('status',        v.status);
        if (this.selectedFile()) fd.append('image', this.selectedFile()!);

        const req$ = id
            ? (fd.append('_method', 'PUT'), this.http.post<SorteoApi>(`${this.apiUrl}/${id}`, fd))
            : this.http.post<SorteoApi>(this.apiUrl, fd);

        req$.subscribe({
            next: () => {
                this.toast.success(id ? 'Sorteo actualizado correctamente.' : 'Sorteo creado correctamente.');
                this.isSaving.set(false);
                this.cerrarModal();
                this.cargarSorteos();
            },
            error: (err) => {
                if (err.status === 422 && err.error?.errors) {
                    // Mostrar errores por campo dentro del modal
                    this.fieldErrors.set(err.error.errors);
                } else {
                    this.toast.httpError(err);
                }
                this.isSaving.set(false);
            }
        });
    }

    // ── Eliminar ─────────────────────────────────────────────────
    abrirConfirmDelete(id: number): void {
        const s = this.sorteos.find(x => x.id === id);
        this.confirmDeleteId.set(id);
        this.confirmDeleteNombre.set(s?.nombre ?? '');
    }

    cancelarEliminar(): void {
        this.confirmDeleteId.set(null);
    }

    confirmarEliminar(): void {
        const id = this.confirmDeleteId();
        if (!id) return;

        this.isDeleting.set(true);

        this.http.delete(`${this.apiUrl}/${id}`).subscribe({
            next: () => {
                const nombre = this.confirmDeleteNombre();
                this.sorteosRaw = this.sorteosRaw.filter(s => s.id !== id);
                this.sorteos    = this.sorteos.filter(s => s.id !== id);
                this.isDeleting.set(false);
                this.confirmDeleteId.set(null);
                this.toast.success(`Sorteo "${nombre}" eliminado.`);
            },
            error: (err) => {
                this.toast.httpError(err);
                this.isDeleting.set(false);
                this.confirmDeleteId.set(null);
            }
        });
    }

    // ── Helpers ──────────────────────────────────────────────────
    private mapear(s: SorteoApi): SorteoFila {
        return {
            id:           s.id,
            nombre:       s.title,
            fecha:        s.draw_date,
            precio:       `$${parseFloat(s.ticket_price).toLocaleString('es-CO')}`,
            totalTickets: s.total_tickets,
            participantes: s.sold_tickets ?? 0,
            estado:       s.status
        };
    }

    private formatDateForInput(dateStr: string): string {
        return dateStr.replace(' ', 'T').slice(0, 16);
    }
}
