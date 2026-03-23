import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';
import { CommonModule } from '@angular/common';

interface Usuario {
    id: number;
    nombre: string;
    email: string;
    activo: boolean;
    rol: string;
    created_at: string;
}

interface Meta {
    total: number;
    current_page: number;
    last_page: number;
    per_page: number;
}

@Component({
    selector: 'app-usuarios',
    standalone: true,
    imports: [FormsModule, CommonModule],
    templateUrl: './usuarios.html',
    styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit, OnDestroy {
    private http = inject(HttpClient);
    private toast = inject(ToastService);
    private searchTimer: ReturnType<typeof setTimeout> | null = null;

    usuarios = signal<Usuario[]>([]);
    meta = signal<Meta>({ total: 0, current_page: 1, last_page: 1, per_page: 10 });
    isLoading = signal(true);
    activosCount = signal(0);
    inactivosCount = signal(0);

    filtroQ = '';
    perPage = 10;

    ngOnInit(): void {
        this.load(1);
    }

    ngOnDestroy(): void {
        if (this.searchTimer) clearTimeout(this.searchTimer);
    }

    load(page: number = 1): void {
        this.isLoading.set(true);
        const url = `${environment.apiUrl}/admin/usuarios?page=${page}&per_page=${this.perPage}&q=${encodeURIComponent(this.filtroQ)}`;

        this.http.get<any>(url)
            .subscribe({
                next: (res) => {
                    this.usuarios.set(res.data.map((u: any) => ({
                        id: u.id,
                        nombre: u.nombre ?? u.name ?? 'Sin nombre',
                        email: u.email ?? '',
                        activo: u.activo ?? u.active ?? false,
                        rol: u.rol ?? u.role ?? '',
                        created_at: u.created_at ?? '',
                    })));
                    this.meta.set(res.meta ?? {
                        total: res.data.length,
                        current_page: 1,
                        last_page: 1,
                        per_page: this.perPage,
                    });
                    this.activosCount.set(
                        res.data.filter((u: any) => u.activo ?? u.active ?? false).length
                    );
                    this.inactivosCount.set(
                        res.data.filter((u: any) => !(u.activo ?? u.active ?? false)).length
                    );
                    this.isLoading.set(false);
                },
                error: (err) => {
                    console.error('API Error:', err);
                    this.toast.httpError(err);
                    this.loadMockData(); // Cargamos datos de prueba si falla
                    this.isLoading.set(false);
                },
            });
    }

    onBuscar(value: string) {
        this.filtroQ = value;
        if (this.searchTimer) clearTimeout(this.searchTimer);
        this.searchTimer = setTimeout(() => this.load(1), 400);
    }

    onPerPageChange() {
        this.load(1);
    }

    get pages(): number[] {
        const { current_page, last_page } = this.meta();
        const start = Math.max(1, current_page - 2);
        const end = Math.min(last_page, start + 4);
        const p = [];
        for (let i = start; i <= end; i++) p.push(i);
        return p;
    }

    // --- DATOS SIMULADOS PARA MODO OFFLINE ---
    private loadMockData(): void {
        const mockUsers: Usuario[] = [
            { id: 1, nombre: 'Alejandro Magno', email: 'admin@immu.com', activo: true, rol: 'admin', created_at: '2023-01-15T10:00:00Z' },
            { id: 2, nombre: 'Carlos Operativo', email: 'carlos@immu.com', activo: true, rol: 'operador', created_at: '2023-05-20T14:30:00Z' },
            { id: 3, nombre: 'Luis Visor', email: 'luis@immu.com', activo: false, rol: 'visor', created_at: '2023-08-11T09:15:00Z' },
            { id: 4, nombre: 'Diana Máster', email: 'diana@immu.com', activo: true, rol: 'admin', created_at: '2023-11-05T16:45:00Z' }
        ];

        this.usuarios.set(mockUsers);
        this.meta.set({ total: 4, current_page: 1, last_page: 1, per_page: 10 });
        this.activosCount.set(3);
        this.inactivosCount.set(1);
    }
}