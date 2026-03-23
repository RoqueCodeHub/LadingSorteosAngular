// src/app/core/services/dashboard.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface DashboardStats {
    totalMiembros: string | number;
    ticketsVendidos: string | number;
    ticketsAprobados: string | number;
    ticketsPendientes: string | number;
    ticketsRechazados: string | number;
    totalRecaudado: string | number;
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

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/admin/stats`;

    getDashboardData(): Observable<DashboardData> {
        return this.http.get<any>(this.apiUrl).pipe(
            map(response => {
                // Si Laravel envuelve la respuesta en { data: { stats: ..., recentActivity: ... } }
                if (response.data) {
                    return response.data as DashboardData;
                }
                // Si Laravel envía el JSON directo
                return response as DashboardData;
            })
        );
    }
}