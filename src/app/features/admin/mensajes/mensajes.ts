import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

interface MensajeApi {
    id: number;
    nombre: string;
    correo: string;
    celular: string | null;
    asunto: string;
    mensaje: string;
    leido: boolean;
    created_at: string;
}

@Component({
    selector: 'app-admin-mensajes',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './mensajes.html',
    styleUrl: './mensajes.css'
})
export class AdminMensajes implements OnInit {
    private http  = inject(HttpClient);
    private toast = inject(ToastService);

    readonly apiUrl = `${environment.apiUrl}/admin/mensajes`;

    isLoading  = signal(false);
    isDeleting = signal(false);

    mensajes:   MensajeApi[] = [];
    detalle     = signal<MensajeApi | null>(null);

    confirmDeleteId    = signal<number | null>(null);
    confirmDeleteNombre = signal('');

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.isLoading.set(true);
        this.http.get<{ data: MensajeApi[] }>(this.apiUrl).subscribe({
            next: (r) => {
                this.mensajes = r.data ?? [];
                this.isLoading.set(false);
            },
            error: (err) => {
                this.toast.httpError(err);
                this.isLoading.set(false);
            }
        });
    }

    get totalNoLeidos(): number { return this.mensajes.filter(m => !m.leido).length; }
    get totalLeidos():   number { return this.mensajes.filter(m => m.leido).length; }

    // ── Ver detalle ──
    verDetalle(m: MensajeApi): void {
        this.detalle.set(m);
        if (!m.leido) this.marcarLeido(m);
    }

    cerrarDetalle(): void {
        this.detalle.set(null);
    }

    // ── Marcar leído ──
    marcarLeido(m: MensajeApi): void {
        this.http.patch(`${this.apiUrl}/${m.id}/leido`, {}).subscribe({
            next: () => {
                const idx = this.mensajes.findIndex(x => x.id === m.id);
                if (idx !== -1) this.mensajes[idx] = { ...this.mensajes[idx], leido: true };
                const d = this.detalle();
                if (d && d.id === m.id) this.detalle.set({ ...d, leido: true });
            },
            error: (err) => this.toast.httpError(err)
        });
    }

    // ── Eliminar ──
    abrirConfirmDelete(m: MensajeApi): void {
        this.confirmDeleteId.set(m.id);
        this.confirmDeleteNombre.set(m.nombre);
    }

    cancelarEliminar(): void { this.confirmDeleteId.set(null); }

    confirmarEliminar(): void {
        const id = this.confirmDeleteId();
        if (!id) return;
        this.isDeleting.set(true);
        this.http.delete(`${this.apiUrl}/${id}`).subscribe({
            next: () => {
                this.mensajes = this.mensajes.filter(m => m.id !== id);
                if (this.detalle()?.id === id) this.detalle.set(null);
                this.isDeleting.set(false);
                this.confirmDeleteId.set(null);
                this.toast.success('Mensaje eliminado.');
            },
            error: (err) => {
                this.toast.httpError(err);
                this.isDeleting.set(false);
                this.confirmDeleteId.set(null);
            }
        });
    }
}
