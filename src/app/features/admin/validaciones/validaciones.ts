import { Component, OnInit, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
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
  tickets?: string[];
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
  selector: 'app-validaciones',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './validaciones.html',
  styleUrl: './validaciones.css',
})
export class Validaciones implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // Estado
  data = signal<Participacion[]>([]);
  meta = signal<Meta>({ total: 0, current_page: 1, last_page: 1, per_page: 20 });
  loading = signal(false);
  sorteosDisponibles = signal<SorteoOpcion[]>([]);
  offlineMode = false;

  // Filtros completos
  filters = signal({ q: '', sorteo_id: '', estado: '', fechaInicio: '', fechaFin: '' });

  // Contadores para tarjetas
  pendientesCount = signal(0);
  validadosCount = signal(0);
  rechazadosCount = signal(0);

  // Modal
  comprobanteUrl = signal<string | null>(null);
  selectedRow = signal<Participacion | null>(null);
  updatingId = signal<number | null>(null);

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos(page: number = 1) {
    if (this.offlineMode) {
      this.loadMockData();
      return;
    }

    this.loading.set(true);
    let params = new HttpParams().set('page', page.toString());
    const currentFilters = this.filters();

    if (currentFilters.q) params = params.set('q', currentFilters.q);
    if (currentFilters.sorteo_id) params = params.set('sorteo_id', currentFilters.sorteo_id);
    if (currentFilters.estado) params = params.set('estado', currentFilters.estado);
    if (currentFilters.fechaInicio) params = params.set('fechaInicio', currentFilters.fechaInicio);
    if (currentFilters.fechaFin) params = params.set('fechaFin', currentFilters.fechaFin);

    this.http.get<any>(`${this.apiUrl}/admin/validaciones`, { params }).subscribe({
      next: (res) => {
        this.data.set(res.data);
        this.meta.set(res.meta);

        if (res.sorteos && this.sorteosDisponibles().length === 0) {
          this.sorteosDisponibles.set(res.sorteos);
        }

        this.actualizarContadoresOffline(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error cargando validaciones:', err);
        alert('Error conectando con la base de datos.');
        this.offlineMode = true;
        this.loadMockData();
        this.loading.set(false);
      }
    });
  }

  aplicarFiltros() {
    this.cargarDatos(1);
  }

  cambiarPagina(page: number) {
    if (page >= 1 && page <= this.meta().last_page) {
      this.cargarDatos(page);
    }
  }

  updateEstado(id: number, nuevoEstado: 'validado' | 'rechazado' | 'pendiente') {
    if (this.offlineMode) {
      alert(`Estado simulado a ${nuevoEstado}`);
      const updated = this.data().map(p => p.id === id ? { ...p, estado: nuevoEstado } : p);
      this.data.set(updated);
      this.actualizarContadoresOffline(updated);
      if (this.selectedRow()?.id === id) {
        this.selectedRow.set({ ...this.selectedRow()!, estado: nuevoEstado });
      }
      return;
    }

    this.updatingId.set(id);

    this.http.put(`${this.apiUrl}/admin/validaciones/${id}/estado`, { estado: nuevoEstado }).subscribe({
      next: () => {
        alert(`Registro marcado como ${nuevoEstado}`);
        this.cargarDatos(this.meta().current_page);
        if (this.selectedRow()?.id === id) {
          this.selectedRow.set({ ...this.selectedRow()!, estado: nuevoEstado });
        }
        this.updatingId.set(null);
      },
      error: (err) => {
        console.error(err);
        alert('Error al actualizar el estado');
        this.updatingId.set(null);
      }
    });
  }

  verComprobante(url: string | null) {
    if (url) {
      // Truco: Quitamos /api de la apiUrl para armar la ruta pública del storage
      const baseUrl = this.apiUrl.replace('/api', '');
      // Laravel retorna algo como "/storage/comprobantes/foto.jpg"
      const fullUrl = url.startsWith('http') ? url : baseUrl + (url.startsWith('/') ? url : '/storage/' + url);

      this.comprobanteUrl.set(fullUrl);
    } else {
      alert('No hay comprobante disponible');
    }
  }

  cerrarComprobante() {
    this.comprobanteUrl.set(null);
  }

  abrirDetalles(item: Participacion) {
    this.selectedRow.set(item);
  }

  cerrarDetalles() {
    this.selectedRow.set(null);
  }

  getPagesArray(): number[] {
    const total = this.meta().last_page;
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  private actualizarContadoresOffline(data: Participacion[]) {
    this.pendientesCount.set(data.filter(p => p.estado === 'pendiente').length);
    this.validadosCount.set(data.filter(p => p.estado === 'validado').length);
    this.rechazadosCount.set(data.filter(p => p.estado === 'rechazado').length);
  }

  private loadMockData() {
    const mockData: Participacion[] = [
      { id: 1042, sorteo_id: 1, sorteo_title: 'Rolex Submariner Gold', usuario_id: 5, nombres: 'Sebastián Mendoza', documento: '74859612', correo: 'sebas@vip.com', celular: '987654321', cantidad_tickets: 5, total: 250.00, estado: 'pendiente', metodo_pago: 'Transferencia BCP', estado_pago: 'pagado', comprobante: null, fecha: '2026-03-21T10:30:00Z', tickets: ['00145', '00146'] }
    ];
    this.data.set(mockData);
    this.meta.set({ total: mockData.length, current_page: 1, last_page: 1, per_page: 20 });
    this.actualizarContadoresOffline(mockData);
  }
}