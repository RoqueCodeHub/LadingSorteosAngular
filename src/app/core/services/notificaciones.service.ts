import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class NotificacionesService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    public pendientesCount = signal<number>(0);
    private ultimoConteo = 0;
    private intervaloId: any;

    iniciarVigilancia() {
        if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
            Notification.requestPermission();
        }

        this.revisarPendientes();

        this.intervaloId = setInterval(() => {
            this.revisarPendientes();
        }, 30000);
    }

    detenerVigilancia() {
        if (this.intervaloId) {
            clearInterval(this.intervaloId);
        }
    }

    private revisarPendientes() {
        this.http.get<{ pendientes: number }>(`${this.apiUrl}/admin/notificaciones/pendientes`).subscribe({
            next: (res) => {
                this.pendientesCount.set(res.pendientes);
                if (res.pendientes > this.ultimoConteo && this.ultimoConteo !== 0) {
                    this.lanzarNotificacionNavegador(res.pendientes);
                }
                this.ultimoConteo = res.pendientes;
            },
            error: (err) => console.error('Error al revisar notificaciones', err)
        });
    }

    private lanzarNotificacionNavegador(cantidad: number) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const opciones: any = { // 'any' evita el error TS2353 de vibrate
                body: `Tienes ${cantidad} registro(s) en espera de revisión.`,
                icon: '/assets/logo.png',
                vibrate: [200, 100, 200]
            };

            const notificacion = new Notification('¡Nuevos registros!', opciones);
            notificacion.onclick = () => window.focus();
        }
    }
}