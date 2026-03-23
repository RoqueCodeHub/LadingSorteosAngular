import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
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
    imports: [CommonModule, DatePipe],
    templateUrl: './mensajes.html',
    styleUrl: './mensajes.css'
})
export class AdminMensajes implements OnInit {
    private http = inject(HttpClient);
    private toast = inject(ToastService);

    readonly apiUrl = `${environment.apiUrl}/admin/mensajes`;

    // ── Estados ──────────────────────────────────────────────────
    isLoading = signal(true);
    isDeleting = signal(false);

    mensajes = signal<MensajeApi[]>([]);
    detalle = signal<MensajeApi | null>(null);

    confirmDeleteId = signal<number | null>(null);
    confirmDeleteNombre = signal('');

    // ── Contadores Reactivos ─────────────────────────────────────
    totalNoLeidos = computed(() => this.mensajes().filter(m => !m.leido).length);
    totalLeidos = computed(() => this.mensajes().filter(m => m.leido).length);

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {
        this.isLoading.set(true);
        this.http.get<{ data: MensajeApi[] }>(this.apiUrl).subscribe({
            next: (res) => {
                this.mensajes.set(res.data);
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

    // ── Leer Mensaje ──
    verDetalle(m: MensajeApi): void {
        this.detalle.set(m);
        if (!m.leido) {
            this.marcarComoLeido(m);
        }
    }

    cerrarDetalle(): void {
        this.detalle.set(null);
    }

    marcarComoLeido(m: MensajeApi): void {
        // Actualización optimista en el front
        this.mensajes.update(list => list.map(x => x.id === m.id ? { ...x, leido: true } : x));
        const d = this.detalle();
        if (d && d.id === m.id) this.detalle.set({ ...d, leido: true });

        // Petición al backend
        this.http.patch(`${this.apiUrl}/${m.id}/leido`, {}).subscribe({
            error: (err) => {
                // Si falla en silencio, no rompemos la experiencia offline
                console.log('Modo offline: simulación de lectura exitosa.');
            }
        });
    }

    // ── Eliminar ──
    abrirConfirmDelete(m: MensajeApi): void {
        this.confirmDeleteId.set(m.id);
        this.confirmDeleteNombre.set(m.asunto); // Mostramos el asunto en lugar del nombre
    }

    cancelarEliminar(): void {
        this.confirmDeleteId.set(null);
    }

    confirmarEliminar(): void {
        const id = this.confirmDeleteId();
        if (!id) return;
        this.isDeleting.set(true);

        // Simulación de borrado offline/online
        setTimeout(() => {
            this.mensajes.update(list => list.filter(m => m.id !== id));
            if (this.detalle()?.id === id) this.detalle.set(null);
            this.isDeleting.set(false);
            this.confirmDeleteId.set(null);
            this.toast.success('Comunicado eliminado de la bandeja.');
        }, 800);
    }

    // ── MOCK DATA ──
    private loadMockData(): void {
        const mock: MensajeApi[] = [
            { id: 1, nombre: 'Ricardo Salinas', correo: 'ricardo.s@empresa.com', celular: '+52 55 1234 5678', asunto: 'Consulta sobre Membresía VIP Oro', mensaje: 'Estimados, me gustaría adquirir 50 tickets para el sorteo del Rolex. ¿Tienen algún trato directo o atención personalizada para compras de este volumen? Quedo atento.', leido: false, created_at: new Date().toISOString() },
            { id: 2, nombre: 'Elena Miranda', correo: 'elena@gmail.com', celular: '987654321', asunto: 'Problema con la pasarela de pago', mensaje: 'Hola, mi tarjeta fue rechazada al intentar comprar el paquete de 10 tickets. ¿Tienen alguna cuenta BCP para hacer transferencia directa?', leido: false, created_at: new Date(Date.now() - 86400000).toISOString() },
            { id: 3, nombre: 'Juan Pérez', correo: 'juan.perez@hotmail.com', celular: null, asunto: 'Sugerencia para próximo sorteo', mensaje: 'Me encantaría que el próximo vehículo a sortear sea una camioneta raptor. ¡Tienen el mejor sistema! Saludos.', leido: true, created_at: new Date(Date.now() - 172800000).toISOString() },
        ];
        this.mensajes.set(mock);
    }
}