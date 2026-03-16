import { Component, OnInit, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

interface Promo {
  id: number;
  sorteo_id: number;
  sorteo_title?: string | null;
  nombre: string;
  cantidad_tickets: number;
  precio_promo: number | string;
  fecha_inicio: string;
  fecha_fin: string;
  activo: boolean;
  vigente: boolean;
}

interface SorteoOpcion {
  id: number;
  title: string;
}

@Component({
  selector: 'app-promociones',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './promociones.html',
  styleUrl: './promociones.css',
})
export class Promociones implements OnInit {
  private http  = inject(HttpClient);
  private toast = inject(ToastService);

  promos    = signal<Promo[]>([]);
  sorteos   = signal<SorteoOpcion[]>([]);
  isLoading = signal(true);
  isSaving  = signal(false);
  modalOpen = signal(false);
  editandoId          = signal<number | null>(null);
  confirmDeleteId     = signal<number | null>(null);
  confirmDeleteNombre = signal('');
  togglingId          = signal<number | null>(null);

  filtroSorteoId = '';

  form = {
    sorteo_id:         null as number | null,
    nombre:            '',
    cantidad_tickets:  1,
    precio_promo:      0,
    fecha_inicio:      '',
    fecha_fin:         '',
    activo:            true,
  };

  ngOnInit() {
    this.loadSorteos();
    this.load();
  }

  load() {
    this.isLoading.set(true);
    const params: Record<string, string> = {};
    if (this.filtroSorteoId) params['sorteo_id'] = this.filtroSorteoId;

    this.http
      .get<{ data: Promo[] }>(`${environment.apiUrl}/admin/promociones`, { params })
      .subscribe({
        next:  (res) => { this.promos.set(res.data ?? []); this.isLoading.set(false); },
        error: (err) => { this.toast.httpError(err); this.isLoading.set(false); },
      });
  }

  private loadSorteos() {
    this.http
      .get<{ data: SorteoOpcion[] }>(`${environment.apiUrl}/admin/raffles`, { params: { per_page: '100' } })
      .subscribe({ next: (r) => this.sorteos.set(r.data ?? []) });
  }

  openCrear() {
    this.editandoId.set(null);
    this.form = { sorteo_id: null, nombre: '', cantidad_tickets: 1, precio_promo: 0, fecha_inicio: '', fecha_fin: '', activo: true };
    this.modalOpen.set(true);
  }

  openEditar(p: Promo) {
    this.editandoId.set(p.id);
    this.form = {
      sorteo_id:        p.sorteo_id,
      nombre:           p.nombre,
      cantidad_tickets: p.cantidad_tickets,
      precio_promo:     Number(p.precio_promo),
      fecha_inicio:     this.toInputDate(p.fecha_inicio),
      fecha_fin:        this.toInputDate(p.fecha_fin),
      activo:           p.activo,
    };
    this.modalOpen.set(true);
  }

  cerrarModal() { this.modalOpen.set(false); }

  save() {
    if (!this.form.sorteo_id || !this.form.nombre.trim()) {
      this.toast.error('Completa los campos obligatorios.');
      return;
    }
    this.isSaving.set(true);
    const body = {
      ...this.form,
      fecha_inicio: this.toApiDate(this.form.fecha_inicio),
      fecha_fin:    this.toApiDate(this.form.fecha_fin),
    };
    const id  = this.editandoId();
    const req = id
      ? this.http.put<{ data: Promo }>(`${environment.apiUrl}/admin/promociones/${id}`, body)
      : this.http.post<{ data: Promo }>(`${environment.apiUrl}/admin/promociones`, body);

    req.subscribe({
      next: () => {
        this.toast.success(id ? 'Promoción actualizada.' : 'Promoción creada.');
        this.modalOpen.set(false);
        this.load();
        this.isSaving.set(false);
      },
      error: (err) => { this.toast.httpError(err); this.isSaving.set(false); },
    });
  }

  toggleActivo(p: Promo) {
    this.togglingId.set(p.id);
    this.http
      .put<{ data: Promo }>(`${environment.apiUrl}/admin/promociones/${p.id}`, { activo: !p.activo })
      .subscribe({
        next: () => {
          this.promos.update(list => list.map(x => x.id === p.id ? { ...x, activo: !x.activo } : x));
          this.togglingId.set(null);
        },
        error: (err) => { this.toast.httpError(err); this.togglingId.set(null); },
      });
  }

  askDelete(p: Promo) {
    this.confirmDeleteId.set(p.id);
    this.confirmDeleteNombre.set(p.nombre);
  }

  cancelDelete() { this.confirmDeleteId.set(null); }

  executeDelete() {
    const id = this.confirmDeleteId();
    if (!id) return;
    this.http.delete(`${environment.apiUrl}/admin/promociones/${id}`).subscribe({
      next: () => {
        this.toast.success('Promoción eliminada.');
        this.promos.update(list => list.filter(p => p.id !== id));
        this.confirmDeleteId.set(null);
      },
      error: (err) => { this.toast.httpError(err); this.confirmDeleteId.set(null); },
    });
  }

  statusLabel(p: Promo): string {
    if (!p.activo) return 'Desactivada';
    return p.vigente ? 'Vigente' : 'Fuera de fecha';
  }

  formatDate(d: string | null): string {
    if (!d) return '—';
    return d.slice(0, 10).split('-').reverse().join('/');
  }

  formatPrice(v: number | string): string {
    return Number(v).toFixed(2);
  }

  private toInputDate(d: string): string {
    if (!d) return '';
    return d.replace(' ', 'T').slice(0, 16);
  }

  private toApiDate(d: string): string {
    if (!d) return '';
    return d.replace('T', ' ') + ':00';
  }
}
