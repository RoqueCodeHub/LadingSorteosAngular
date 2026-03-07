import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AuthService, User } from '../../../core/auth/auth';

@Component({
    selector: 'app-dashboard',
    imports: [CommonModule, DatePipe],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
    user: User | null = null;
    currentTime = signal(new Date());
    private clockInterval: ReturnType<typeof setInterval> | null = null;
    private authService = inject(AuthService);

    stats = [
        { label: 'Usuarios Activos', value: '1,248', trend: '+12%', color: '#2D6E76' },
        { label: 'Ventas Hoy', value: '$8,430', trend: '+5.2%', color: '#0d9488' },
        { label: 'Tickets Abiertos', value: '34', trend: '-3', color: '#7c3aed' },
        { label: 'Uptime Sistema', value: '99.9%', trend: 'Estable', color: '#059669' },
    ];

    recentActivity = [
        { action: 'Nuevo usuario registrado', user: 'María G.', time: 'Hace 5 min', type: 'success' },
        { action: 'Reporte generado', user: 'Carlos M.', time: 'Hace 12 min', type: 'info' },
        { action: 'Error de pago procesado', user: 'Sistema', time: 'Hace 30 min', type: 'warning' },
        { action: 'Backup completado', user: 'Automático', time: 'Hace 1h', type: 'success' },
    ];

    ngOnInit(): void {
        this.user = this.authService.getUser();
        this.clockInterval = setInterval(() => {
            this.currentTime.set(new Date());
        }, 1000);
    }

    ngOnDestroy(): void {
        if (this.clockInterval) clearInterval(this.clockInterval);
    }

    get greeting(): string {
        const hour = new Date().getHours();
        if (hour < 12) return 'Buenos días';
        if (hour < 18) return 'Buenas tardes';
        return 'Buenas noches';
    }
}
