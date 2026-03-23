import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface SorteoApi {
    id: number;
    title: string;
    description: string;
    image_url: string;
    ticket_price: string;
    total_tickets: number;
    draw_date: string;
    status: 'active' | 'inactive' | 'pending' | 'finished' | 'cancelled';
    sold_tickets?: number;
}

interface SorteoFila {
    id: number;
    nombre: string;
    fecha: string;
    precio: string;
    precio_num: number; // Para el formulario al editar
    totalTickets: number;
    participantes: number;
    estado: string;
}

@Component({
    selector: 'app-sorteos',
    standalone: true,
    imports: [CommonModule, DatePipe, ReactiveFormsModule],
    templateUrl: './sorteos.html',
    styleUrl: './sorteos.css'
})
export class Sorteos implements OnInit {
    private fb = inject(FormBuilder);
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    // ── ESTADO GENERAL ───────────────────────────────────────────
    sorteos = signal<SorteoFila[]>([]);
    isLoading = signal<boolean>(false);
    isSaving = signal<boolean>(false);

    // ── MODALES ──────────────────────────────────────────────────
    mostrarModal = signal<boolean>(false);
    isEditMode = signal<boolean>(false);
    currentId = signal<number | null>(null);

    mostrarModalEliminar = signal<boolean>(false);
    confirmDeleteId = signal<number | null>(null);
    confirmDeleteNombre = signal<string>('');

    // ── FORMULARIO ───────────────────────────────────────────────
    sorteoForm: FormGroup;
    selectedFile: File | null = null;

    constructor() {
        this.sorteoForm = this.fb.group({
            nombre: ['', Validators.required],
            descripcion: ['Sorteo Exclusivo'], // Campo extra para Laravel
            fecha: ['', Validators.required],
            precio: ['', [Validators.required, Validators.min(0)]],
            totalTickets: ['', [Validators.required, Validators.min(1)]]
        });
    }

    ngOnInit(): void {
        this.cargarDatos();
    }

    // ── ESTADÍSTICAS ─────────────────────────────────────────────
    get totalActivos(): number {
        return this.sorteos().filter(s => s.estado === 'active').length;
    }

    get totalRecaudadoEstimado(): number {
        return this.sorteos().reduce((acc, curr) => {
            const precio = curr.precio_num || 0;
            return acc + (curr.participantes * precio);
        }, 0);
    }

    // ── CRUD CON LARAVEL ─────────────────────────────────────────

    cargarDatos(): void {
        this.isLoading.set(true);
        this.http.get<{ data: SorteoApi[] }>(`${this.apiUrl}/admin/raffles`).subscribe({
            next: (res) => {
                const filas = res.data.map(s => this.mapear(s));
                this.sorteos.set(filas);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error(err);
                alert('Error al cargar las campañas');
                this.isLoading.set(false);
            }
        });
    }

    saveSorteo(): void {
        if (this.sorteoForm.invalid) {
            this.sorteoForm.markAllAsTouched();
            return;
        }

        this.isSaving.set(true);
        const formValues = this.sorteoForm.value;

        // Empaquetar como Laravel lo espera (FormData para soportar imágenes)
        const formData = new FormData();
        formData.append('title', formValues.nombre);
        formData.append('description', formValues.descripcion);
        formData.append('draw_date', formValues.fecha);
        formData.append('ticket_price', formValues.precio.toString());
        formData.append('total_tickets', formValues.totalTickets.toString());

        if (this.selectedFile) {
            formData.append('image', this.selectedFile);
        }

        const editId = this.currentId();

        if (this.isEditMode() && editId !== null) {
            // Laravel usa _method=PUT cuando enviamos un FormData en edición
            formData.append('_method', 'PUT');
            this.http.post(`${this.apiUrl}/admin/raffles/${editId}`, formData).subscribe({
                next: () => {
                    alert('Campaña actualizada con éxito');
                    this.cerrarModal();
                    this.cargarDatos();
                },
                error: (err) => {
                    alert('Error al actualizar: ' + (err.error?.message || 'Revisa los datos'));
                    this.isSaving.set(false);
                }
            });
        } else {
            // Modo Crear
            this.http.post(`${this.apiUrl}/admin/raffles`, formData).subscribe({
                next: () => {
                    alert('Campaña VIP creada con éxito');
                    this.cerrarModal();
                    this.cargarDatos();
                },
                error: (err) => {
                    alert('Error al crear: ' + (err.error?.message || 'Revisa los datos'));
                    this.isSaving.set(false);
                }
            });
        }
    }

    toggleEstado(id: number): void {
        this.http.patch(`${this.apiUrl}/admin/raffles/${id}/toggle`, {}).subscribe({
            next: () => this.cargarDatos(),
            error: () => alert('Error al cambiar el estado de la campaña')
        });
    }

    confirmarEliminacion(): void {
        const id = this.confirmDeleteId();
        if (id !== null) {
            this.http.delete(`${this.apiUrl}/admin/raffles/${id}`).subscribe({
                next: () => {
                    alert('La campaña ha sido eliminada permanentemente');
                    this.cerrarModalEliminar();
                    this.cargarDatos();
                },
                error: () => alert('No se pudo eliminar la campaña')
            });
        }
    }

    // ── MANEJO DE ARCHIVOS Y MODALES ──────────────────────────────

    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            this.selectedFile = input.files[0];
        }
    }

    abrirModal(): void {
        this.isEditMode.set(false);
        this.currentId.set(null);
        this.selectedFile = null;
        this.sorteoForm.reset({
            descripcion: 'Sorteo Exclusivo'
        });
        this.mostrarModal.set(true);
    }

    editarSorteo(s: SorteoFila): void {
        this.isEditMode.set(true);
        this.currentId.set(s.id);
        this.selectedFile = null;

        // Cargar datos en el formulario
        this.sorteoForm.patchValue({
            nombre: s.nombre,
            descripcion: 'Sorteo Exclusivo',
            fecha: s.fecha.substring(0, 16), // Formato datetime-local YYYY-MM-DDThh:mm
            precio: s.precio_num,
            totalTickets: s.totalTickets
        });
        this.mostrarModal.set(true);
    }

    cerrarModal(): void {
        this.mostrarModal.set(false);
        this.isSaving.set(false);
    }

    prepararEliminar(s: SorteoFila): void {
        this.confirmDeleteId.set(s.id);
        this.confirmDeleteNombre.set(s.nombre);
        this.mostrarModalEliminar.set(true);
    }

    cerrarModalEliminar(): void {
        this.mostrarModalEliminar.set(false);
        this.confirmDeleteId.set(null);
    }

    // ── UTILIDADES ───────────────────────────────────────────────
    private mapear(s: SorteoApi): SorteoFila {
        return {
            id: s.id,
            nombre: s.title,
            fecha: s.draw_date,
            precio: `S/ ${parseFloat(s.ticket_price).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
            precio_num: parseFloat(s.ticket_price),
            totalTickets: s.total_tickets,
            participantes: s.sold_tickets ?? 0,
            estado: s.status,
        };
    }
}