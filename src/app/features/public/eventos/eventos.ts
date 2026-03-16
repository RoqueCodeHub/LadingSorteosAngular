import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';

interface SorteoApi {
  id: number;
  title: string;
  description: string;
  image_url: string;
  ticket_price: string;
  total_tickets: number;
  draw_date: string;
  status: 'active' | 'pending' | 'finished' | 'cancelled';
  sold_tickets?: number;
}

export interface Promocion {
  id: number;
  nombre: string;
  cantidad_tickets: number;
  precio_promo: number;
  precio_unitario: number;
  fecha_fin: string;
}

export interface Evento {
  id: number;
  titulo: string;
  descripcion: string;
  imagen: string;
  fecha: string;
  precioTicket: number;
  ticketsDisponibles: number;
  ticketsTotal: number;
  estado: 'activo' | 'agotado' | 'proximo';
}

@Component({
  selector: 'app-eventos',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './eventos.html',
  styleUrl: './eventos.css',
})
export class EventosComponent implements OnInit {
  private http = inject(HttpClient);

  eventos     = signal<Evento[]>([]);
  isLoading   = signal(true);
  promociones = signal<Map<number, Promocion[]>>(new Map());

  eventoActivo = computed(() => this.eventos().find(e => e.estado === 'activo') ?? null);
  otrosEventos = computed(() => this.eventos().filter(e => e.estado !== 'activo'));

  ngOnInit(): void {
    this.http
      .get<{ data: SorteoApi[] }>(`${environment.apiUrl}/raffles`)
      .subscribe({
        next: (res) => {
          const sorteos = res.data ?? [];
          this.eventos.set(sorteos.map(s => this.mapear(s)));
          this.isLoading.set(false);
          // Cargar promociones vigentes de cada sorteo en paralelo
          sorteos.forEach(s => this.cargarPromos(s.id));
        },
        error: () => { this.isLoading.set(false); },
      });
  }

  private cargarPromos(sorteoId: number): void {
    this.http
      .get<{ data: Promocion[] }>(`${environment.apiUrl}/raffles/${sorteoId}/promociones`)
      .subscribe({
        next: (res) => {
          this.promociones.update(map => {
            const nuevo = new Map(map);
            nuevo.set(sorteoId, res.data ?? []);
            return nuevo;
          });
        },
        error: () => {} // sin promos: se oculta la sección
      });
  }

  promosDeEvento(id: number): Promocion[] {
    return this.promociones().get(id) ?? [];
  }

  /** Ahorro total vs comprar los tickets al precio individual */
  ahorroPromo(promo: Promocion, precioUnitario: number): number {
    const sinPromo = promo.cantidad_tickets * precioUnitario;
    return Math.max(0, parseFloat((sinPromo - promo.precio_promo).toFixed(2)));
  }

  private mapear(s: SorteoApi): Evento {
    const sold        = s.sold_tickets ?? 0;
    const disponibles = Math.max(0, s.total_tickets - sold);

    let estado: Evento['estado'];
    if (s.status === 'finished' || s.status === 'cancelled' || disponibles === 0) {
      estado = 'agotado';
    } else if (s.status === 'pending') {
      estado = 'proximo';
    } else {
      estado = 'activo';
    }

    return {
      id:                 s.id,
      titulo:             s.title,
      descripcion:        s.description,
      imagen:             this.storageUrl(s.image_url),
      fecha:              this.formatDate(s.draw_date),
      precioTicket:       parseFloat(s.ticket_price),
      ticketsDisponibles: disponibles,
      ticketsTotal:       s.total_tickets,
      estado,
    };
  }

  private storageUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    const base = environment.apiUrl.replace(/\/api\/v\d+.*$/, '');
    return `${base}${path}`;
  }

  private formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr.replace(' ', 'T'));
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  porcentaje(e: Evento): number {
    if (e.ticketsTotal === 0) return 0;
    return Math.round(((e.ticketsTotal - e.ticketsDisponibles) / e.ticketsTotal) * 100);
  }

  trackById(_: number, e: Evento): number { return e.id; }
  trackPromo(_: number, p: Promocion): number { return p.id; }
}
