import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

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
    imports: [FormsModule],
    templateUrl: './usuarios.html',
    styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit, OnDestroy {
    private http  = inject(HttpClient);
    private toast = inject(ToastService);
    private searchTimer: ReturnType<typeof setTimeout> | null = null;

    usuarios   = signal<Usuario[]>([]);
    meta       = signal<Meta>({ total: 0, current_page: 1, last_page: 1, per_page: 10 });
    isLoading  = signal(true);
    activosCount   = signal(0);
    inactivosCount = signal(0);

    filtroQ  = '';
    perPage  = 10;

    ngOnInit() {
        this.load();
    }

    ngOnDestroy() {
        if (this.searchTimer) clearTimeout(this.searchTimer);
    }

    load(page = 1) {
        this.isLoading.set(true);
        const params: Record<string, string> = {
            page:     String(page),
            per_page: String(this.perPage),
        };
        if (this.filtroQ.trim()) params['q'] = this.filtroQ.trim();

        this.http
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .get<{ data: any[]; meta: Meta }>(
                `${environment.apiUrl}/admin/usuarios`,
                { params }
            )
            .subscribe({
                next: (res) => {
                    this.usuarios.set(res.data.map(u => ({
                        id:         u.id,
                        nombre:     u.nombre ?? u.name  ?? '',
                        email:      u.email,
                        activo:     u.activo  ?? u.active ?? false,
                        rol:        u.rol     ?? u.role   ?? '',
                        created_at: u.created_at ?? '',
                    })));
                    this.meta.set(res.meta ?? {
                        total:        res.data.length,
                        current_page: 1,
                        last_page:    1,
                        per_page:     this.perPage,
                    });
                    this.activosCount.set(
                        res.data.filter(u => u.activo ?? u.active ?? false).length
                    );
                    this.inactivosCount.set(
                        res.data.filter(u => !(u.activo ?? u.active ?? false)).length
                    );
                    this.isLoading.set(false);
                },
                error: (err) => { this.toast.httpError(err); this.isLoading.set(false); },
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
        const end   = Math.min(last_page, current_page + 2);
        return Array.from({ length: end - start + 1 }, (_, i) => start + i);
    }
}
