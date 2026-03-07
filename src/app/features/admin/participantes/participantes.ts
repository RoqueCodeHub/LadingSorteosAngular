import { Component, OnInit, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface Participacion {
  id: number;
  sorteo_id: number;
  sorteo_title: string | null;
  usuario_id: number;
  nombres: string | null;
  documento: string | null;
  correo: string | null;
  celular: string | null;
  cantidad_tickets: number;
  total: number;
  estado: 'pendiente' | 'validado' | 'rechazado';
  metodo_pago: string | null;
  estado_pago: string | null;
  comprobante: string | null;
  fecha: string | null;
}

interface Meta {
  total: number;
  current_page: number;
  last_page: number;
  per_page: number;
}

interface SorteoOpcion {
  id: number;
  title: string;
}

@Component({
  selector: 'app-participantes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './participantes.html',
  styleUrl: './participantes.css',
})
export class Participantes implements OnInit {
  private http = inject(HttpClient);

  participaciones = signal<Participacion[]>([]);
  meta = signal<Meta>({ total: 0, current_page: 1, last_page: 1, per_page: 20 });
  isLoading = signal(true);
  updatingId = signal<number | null>(null);
  comprobanteUrl = signal<string | null>(null);
  loadingComprobante = signal<number | null>(null);

  pendientesCount = signal(0);
  validadosCount = signal(0);
  rechazadosCount = signal(0);

  sorteos = signal<SorteoOpcion[]>([]);

  filtroQ = '';
  filtroEstado = '';
  filtroSorteoId = '';

  ngOnInit() {
    this.loadSorteos();
    this.loadStats();
    this.load();
  }

  load(page = 1) {
    this.isLoading.set(true);
    const params: Record<string, string> = { page: String(page), per_page: '20' };
    if (this.filtroQ.trim())    params['q']         = this.filtroQ.trim();
    if (this.filtroEstado)      params['estado']     = this.filtroEstado;
    if (this.filtroSorteoId)    params['sorteo_id']  = this.filtroSorteoId;

    this.http
      .get<{ data: Participacion[]; meta: Meta }>(
        `${environment.apiUrl}/admin/participaciones`,
        { params }
      )
      .subscribe({
        next: (res) => {
          this.participaciones.set(res.data);
          this.meta.set(res.meta);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      });
  }

  private loadStats() {
    const base = `${environment.apiUrl}/admin/participaciones`;
    this.http
      .get<{ meta: { total: number } }>(base, { params: { per_page: '1', estado: 'pendiente' } })
      .subscribe({ next: (r) => this.pendientesCount.set(r.meta.total) });
    this.http
      .get<{ meta: { total: number } }>(base, { params: { per_page: '1', estado: 'validado' } })
      .subscribe({ next: (r) => this.validadosCount.set(r.meta.total) });
    this.http
      .get<{ meta: { total: number } }>(base, { params: { per_page: '1', estado: 'rechazado' } })
      .subscribe({ next: (r) => this.rechazadosCount.set(r.meta.total) });
  }

  private loadSorteos() {
    this.http
      .get<{ data: SorteoOpcion[] }>(`${environment.apiUrl}/admin/sorteos`, { params: { per_page: '100' } })
      .subscribe({ next: (r) => this.sorteos.set(r.data ?? []) });
  }

  updateEstado(id: number, estado: 'validado' | 'rechazado') {
    this.updatingId.set(id);
    this.http
      .put<{ data: Participacion }>(
        `${environment.apiUrl}/admin/participaciones/${id}/estado`,
        { estado }
      )
      .subscribe({
        next: (res) => {
          this.participaciones.update((list) =>
            list.map((p) => (p.id === id ? res.data : p))
          );
          this.updatingId.set(null);
          this.loadStats();
        },
        error: () => this.updatingId.set(null),
      });
  }

  verComprobante(participacion: Participacion) {
    // Llama al endpoint dedicado; si falla, usa la URL embebida
    this.loadingComprobante.set(participacion.id);
    this.http
      .get<{ url: string }>(`${environment.apiUrl}/admin/participaciones/${participacion.id}/comprobante`)
      .subscribe({
        next: (res) => {
          this.comprobanteUrl.set(res.url);
          this.loadingComprobante.set(null);
        },
        error: () => {
          // Fallback a la URL que ya viene en el listado
          if (participacion.comprobante) this.comprobanteUrl.set(participacion.comprobante);
          this.loadingComprobante.set(null);
        },
      });
  }

  cerrarComprobante() {
    this.comprobanteUrl.set(null);
  }

  limpiarFiltros() {
    this.filtroQ = '';
    this.filtroEstado = '';
    this.filtroSorteoId = '';
    this.load();
  }

  formatDate(fecha: string | null): string {
    if (!fecha) return '—';
    return fecha.slice(0, 10);
  }

  get pages(): number[] {
    const { current_page, last_page } = this.meta();
    const start = Math.max(1, current_page - 2);
    const end = Math.min(last_page, current_page + 2);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }
}
