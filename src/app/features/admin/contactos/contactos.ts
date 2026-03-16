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
    { value: 'whatsapp',   label: 'WhatsApp'   },
    { value: 'correo',     label: 'Correo'     },
    { value: 'instagram',  label: 'Instagram'  },
    { value: 'facebook',   label: 'Facebook'   },
    { value: 'tiktok',     label: 'TikTok'     },
    { value: 'youtube',    label: 'YouTube'    },
    { value: 'web',        label: 'Sitio Web'  },
    { value: 'telefono',   label: 'Teléfono'   },
    { value: 'otro',       label: 'Otro'       },
];

@Component({
    selector: 'app-admin-contactos',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './contactos.html',
    styleUrl: './contactos.css'
})
export class AdminContactos implements OnInit {
    private fb    = inject(FormBuilder);
    private http  = inject(HttpClient);
    private toast = inject(ToastService);

    readonly apiUrl  = `${environment.apiUrl}/admin/contactos`;
    readonly tipos   = TIPOS;

    isLoading   = signal(false);
    isSaving    = signal(false);
    isDeleting  = signal(false);
    isModalOpen = signal(false);
    editandoId  = signal<number | null>(null);
    fieldErrors = signal<Record<string, string[]>>({});

    confirmDeleteId     = signal<number | null>(null);
    confirmDeleteLabel  = signal('');

    contactos: ContactoApi[] = [];

    form: FormGroup = this.fb.group({
        tipo:     ['whatsapp', [Validators.required]],
        etiqueta: ['', [Validators.required, Validators.maxLength(150)]],
        valor:    ['', [Validators.required, Validators.maxLength(500)]],
        icono:    [''],
        orden:    [0],
        activo:   [true],
    });

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.isLoading.set(true);
        this.http.get<{ data: ContactoApi[] }>(this.apiUrl).subscribe({
            next: (r) => {
                this.contactos = r.data ?? [];
                this.isLoading.set(false);
            },
            error: (err) => {
                this.toast.httpError(err);
                this.isLoading.set(false);
            }
        });
    }

    get totalActivos():   number { return this.contactos.filter(c => c.activo).length; }
    get totalInactivos(): number { return this.contactos.filter(c => !c.activo).length; }

    fe(campo: string): string {
        return this.fieldErrors()[campo]?.[0] ?? '';
    }

    tipoLabel(value: string): string {
        return TIPOS.find(t => t.value === value)?.label ?? value;
    }

    // ── Crear ──
    abrirModal(): void {
        this.editandoId.set(null);
        this.fieldErrors.set({});
        this.form.reset({ tipo: 'whatsapp', orden: 0, activo: true });
        this.isModalOpen.set(true);
    }

    // ── Editar ──
    abrirModalEditar(c: ContactoApi): void {
        this.editandoId.set(c.id);
        this.fieldErrors.set({});
        this.form.setValue({
            tipo:     c.tipo,
            etiqueta: c.etiqueta,
            valor:    c.valor,
            icono:    c.icono ?? '',
            orden:    c.orden,
            activo:   c.activo,
        });
        this.isModalOpen.set(true);
    }

    cerrarModal(): void {
        this.isModalOpen.set(false);
        this.editandoId.set(null);
        this.fieldErrors.set({});
    }

    guardar(): void {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }

        this.isSaving.set(true);
        this.fieldErrors.set({});
        const body = this.form.value;
        const id   = this.editandoId();

        const req$ = id
            ? this.http.put<any>(`${this.apiUrl}/${id}`, body)
            : this.http.post<any>(this.apiUrl, body);

        req$.subscribe({
            next: () => {
                this.toast.success(id ? 'Contacto actualizado.' : 'Contacto creado.');
                this.isSaving.set(false);
                this.cerrarModal();
                this.cargar();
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

    // ── Eliminar ──
    abrirConfirmDelete(c: ContactoApi): void {
        this.confirmDeleteId.set(c.id);
        this.confirmDeleteLabel.set(c.etiqueta);
    }

    cancelarEliminar(): void { this.confirmDeleteId.set(null); }

    confirmarEliminar(): void {
        const id = this.confirmDeleteId();
        if (!id) return;

        this.isDeleting.set(true);
        this.http.delete(`${this.apiUrl}/${id}`).subscribe({
            next: () => {
                this.contactos = this.contactos.filter(c => c.id !== id);
                this.isDeleting.set(false);
                this.confirmDeleteId.set(null);
                this.toast.success(`Contacto "${this.confirmDeleteLabel()}" eliminado.`);
            },
            error: (err) => {
                this.toast.httpError(err);
                this.isDeleting.set(false);
                this.confirmDeleteId.set(null);
            }
        });
    }
}
