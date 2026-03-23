import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

interface ContactoApi {
    id: number;
    tipo: string;
    etiqueta: string;
    valor: string;
    icono: string | null;
    orden: number;
    activo: boolean;
}

const TIPOS = [
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'correo', label: 'Correo VIP' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'web', label: 'Sitio Web' },
    { value: 'telefono', label: 'Teléfono' },
    { value: 'otro', label: 'Otro' },
];

@Component({
    selector: 'app-admin-contactos',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './contactos.html',
    styleUrl: './contactos.css'
})
export class AdminContactos implements OnInit {
    private fb = inject(FormBuilder);
    private http = inject(HttpClient);
    private toast = inject(ToastService);

    readonly apiUrl = `${environment.apiUrl}/admin/contactos`;
    readonly tiposContacto = TIPOS;

    // ── Estados ──────────────────────────────────────────────────
    isLoading = signal(true);
    isSaving = signal(false);
    isDeleting = signal(false);

    contactos = signal<ContactoApi[]>([]);

    // Modales
    isModalOpen = signal(false);
    editandoId = signal<number | null>(null);

    confirmDeleteId = signal<number | null>(null);
    confirmDeleteLabel = signal('');

    // Formulario
    form: FormGroup;
    fieldErrors = signal<Record<string, string[]>>({});

    constructor() {
        this.form = this.fb.group({
            tipo: ['whatsapp', Validators.required],
            etiqueta: ['', [Validators.required, Validators.maxLength(100)]],
            valor: ['', [Validators.required, Validators.maxLength(255)]],
            icono: [''],
            orden: [0, [Validators.required, Validators.min(0)]],
            activo: [true]
        });
    }

    ngOnInit(): void {
        this.cargar();
    }

    // ── Contadores Reactivos ──
    get totalActivos(): number { return this.contactos().filter(c => c.activo).length; }
    get totalInactivos(): number { return this.contactos().filter(c => !c.activo).length; }

    // ── Cargar ──
    cargar(): void {
        this.isLoading.set(true);
        this.http.get<{ data: ContactoApi[] }>(this.apiUrl).subscribe({
            next: (res) => {
                this.contactos.set(res.data);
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

    // ── Crear / Editar ──
    abrirModal(c?: ContactoApi): void {
        this.fieldErrors.set({});
        if (c) {
            this.editandoId.set(c.id);
            this.form.patchValue(c);
        } else {
            this.editandoId.set(null);
            this.form.reset({ tipo: 'whatsapp', orden: 0, activo: true });
        }
        this.isModalOpen.set(true);
    }

    cerrarModal(): void {
        if (this.isSaving()) return;
        this.isModalOpen.set(false);
    }

    guardar(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.isSaving.set(true);
        this.fieldErrors.set({});

        // Simulación para modo offline
        setTimeout(() => {
            this.toast.success(this.editandoId() ? 'Canal actualizado en el directorio.' : 'Nuevo canal de atención añadido.');
            this.isSaving.set(false);
            this.cerrarModal();
            this.cargar();
        }, 800);
    }

    toggleActivoControl(): void {
        const ctrl = this.form.get('activo');
        if (ctrl) ctrl.setValue(!ctrl.value);
    }

    // ── Eliminar ──
    abrirConfirmDelete(c: ContactoApi): void {
        this.confirmDeleteId.set(c.id);
        this.confirmDeleteLabel.set(c.etiqueta);
    }

    cancelarEliminar(): void {
        this.confirmDeleteId.set(null);
    }

    confirmarEliminar(): void {
        const id = this.confirmDeleteId();
        if (!id) return;

        this.isDeleting.set(true);
        // Simulación offline
        setTimeout(() => {
            this.contactos.update(list => list.filter(c => c.id !== id));
            this.isDeleting.set(false);
            this.confirmDeleteId.set(null);
            this.toast.success(`Canal "${this.confirmDeleteLabel()}" eliminado.`);
        }, 800);
    }

    // ── MOCK DATA ──
    private loadMockData(): void {
        const mock: ContactoApi[] = [
            { id: 1, tipo: 'whatsapp', etiqueta: 'Atención VIP 24/7', valor: '+51 987 654 321', icono: 'fa-whatsapp', orden: 1, activo: true },
            { id: 2, tipo: 'instagram', etiqueta: '@SorteosLuxury', valor: 'https://instagram.com/sorteosluxury', icono: 'fa-instagram', orden: 2, activo: true },
            { id: 3, tipo: 'correo', etiqueta: 'Soporte Pagos', valor: 'pagos@luxuryvault.com', icono: 'fa-envelope', orden: 3, activo: false },
        ];
        this.contactos.set(mock);
    }
}