import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AuthService, User } from '../../../core/auth/auth';
import { DashboardService } from '../../../core/services/dashboard.service';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';

// 1. Interfaces exactas a las del backend
export interface DashboardStats {
    totalMiembros: number;
    sorteosActivos: number;
    totalRecaudado: string | number; // String para cuando lo formateemos
    ticketsAprobados: number;
    ticketsPendientes: number;
    ticketsRechazados: number;
    totalGanadores: number;
    mensajesNuevos: number;
}

export interface ActivityItem {
    action: string;
    user: string;
    time: string;
    type: 'success' | 'info' | 'warning' | 'error';
}

export interface ChartDataset {
    labels: string[];
    values: number[];
}

export interface DashboardData {
    stats: DashboardStats;
    recentActivity: ActivityItem[];
    chartData?: {
        mensual: ChartDataset;
        semanal: ChartDataset;
    };
}

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, DatePipe, BaseChartDirective],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
    user: User | null = null;
    greeting = 'Bienvenido de vuelta';

    private authService = inject(AuthService);
    private dashboardService = inject(DashboardService);

    // Signals reactivos
    dashboardData = signal<DashboardData | null>(null);
    isLoading = signal(true);
    errorMessage = signal<string | null>(null);

    // Inicia en semanal
    chartMode = signal<'mensual' | 'semanal'>('semanal');

    // Configuración del gráfico
    public lineChartData: ChartConfiguration<'line'>['data'] = { labels: [], datasets: [] };
    // Configuración del gráfico con el eje Y corregido
    public lineChartOptions: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true, // Fuerza a que el gráfico inicie en 0
                min: 0 // Evita números negativos
            }
        }
    };

    ngOnInit(): void {
        this.setGreeting();
        this.user = this.authService.getUser();
        this.loadData();
    }

    ngOnDestroy(): void { }

    private setGreeting(): void {
        const hour = new Date().getHours();
        if (hour < 12) this.greeting = 'Buenos días';
        else if (hour < 18) this.greeting = 'Buenas tardes';
        else this.greeting = 'Buenas noches';
    }

    private loadData(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        this.dashboardService.getDashboardData().subscribe({
            next: (res: any) => {
                const data = res.data ? res.data : res;

                // Formateamos el dinero
                if (data.stats && typeof data.stats.totalRecaudado === 'number') {
                    data.stats.totalRecaudado = `S/ ${data.stats.totalRecaudado.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
                }

                // Inyectamos gráfica semanal por defecto
                if (data.chartData) {
                    this.updateChart(data.chartData.semanal, 'Ingresos (Últimos 7 días)');
                }

                this.dashboardData.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error cargando el dashboard real:', err);
                this.errorMessage.set('Conexión con la bóveda perdida. Mostrando respaldo local.');
                this.loadMockData();
                this.isLoading.set(false);
            }
        });
    }

    // Datos falsos por si el backend se cae (Modo Offline) adaptado a las 8 tarjetas
    private loadMockData(): void {
        this.dashboardData.set({
            stats: {
                totalMiembros: 0,
                sorteosActivos: 0,
                totalRecaudado: 'S/ 0.00',
                ticketsAprobados: 0,
                ticketsPendientes: 0,
                ticketsRechazados: 0,
                totalGanadores: 0,
                mensajesNuevos: 0
            },
            recentActivity: []
        });
    }

    toggleChartMode(mode: 'mensual' | 'semanal'): void {
        this.chartMode.set(mode);
        const data = this.dashboardData()?.chartData;

        if (data) {
            if (mode === 'mensual') {
                this.updateChart(data.mensual, 'Ingresos (Últimos 7 meses)');
            } else {
                this.updateChart(data.semanal, 'Ingresos (Últimos 7 días)');
            }
            this.lineChartData = { ...this.lineChartData };
        }
    }

    private updateChart(dataset: any, labelText: string): void {
        this.lineChartData = {
            labels: dataset.labels,
            datasets: [
                {
                    data: dataset.values,
                    label: labelText,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#f59e0b',
                }
            ]
        };
    }
}