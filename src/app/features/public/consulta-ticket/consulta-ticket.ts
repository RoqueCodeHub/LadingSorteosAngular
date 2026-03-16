import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface ParticipacionApi {
  id: number;
  raffle?: { title: string; draw_date?: string };
  raffle_title?: string;
  tickets?: string[];
  estado: 'pendiente' | 'validado' | 'rechazado';
  fecha?: string;
  created_at?: string;
}

export interface TicketResult {
  sorteo: string;
  estado: 'pendiente' | 'aprobado' | 'rechazado' | 'ganador';
  fecha: string;
  codigos: string[];
}

@Component({
  selector: 'app-consulta-ticket',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './consulta-ticket.html',
  styleUrl: './consulta-ticket.css',
})
export class ConsultaTicketComponent {

  documento = '';
  isLoading   = signal(false);
  errorMsg    = signal<string | null>(null);
  tickets     = signal<TicketResult[]>([]);
  buscado     = signal(false);
  modalAbierto = signal(false);

  constructor(private http: HttpClient) {}

  get totalCodigos(): number {
    return this.tickets().reduce((sum, t) => sum + t.codigos.length, 0);
  }

  consultar(): void {
    const doc = this.documento.trim();
    if (!doc) {
      this.errorMsg.set('Por favor ingresa tu DNI o CE.');
      return;
    }

    this.isLoading.set(true);
    this.errorMsg.set(null);
    this.buscado.set(false);
    this.tickets.set([]);

    this.http
      .get<ParticipacionApi[] | { data: ParticipacionApi[] }>(
        `${environment.apiUrl}/consulta-ticket`,
        { params: { q: doc } }
      )
      .subscribe({
        next: (res) => {
          const parts: ParticipacionApi[] = Array.isArray(res)
            ? res
            : ((res as { data: ParticipacionApi[] }).data ?? []);

          const results: TicketResult[] = parts.map(p => ({
            sorteo: p.raffle?.title ?? p.raffle_title ?? 'Sorteo',
            fecha:  this.formatDate(p.raffle?.draw_date ?? p.fecha ?? p.created_at ?? ''),
            estado: this.mapEstado(p.estado),
            codigos: p.tickets ?? [],
          }));

          this.isLoading.set(false);
          this.buscado.set(true);
          this.tickets.set(results);
          if (results.length > 0) this.modalAbierto.set(true);
        },
        error: (err) => {
          this.isLoading.set(false);
          this.buscado.set(true);
          if (err.status === 404) {
            this.errorMsg.set('No encontramos tickets con ese documento.');
          } else if (err.status === 0) {
            this.errorMsg.set('No se puede conectar al servidor.');
          } else {
            this.errorMsg.set('Ocurrió un error. Intenta de nuevo.');
          }
        },
      });
  }

  private mapEstado(estado: ParticipacionApi['estado']): TicketResult['estado'] {
    if (estado === 'validado') return 'aprobado';
    return estado as TicketResult['estado'];
  }

  private formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr.replace(' ', 'T'));
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  estadoLabel(estado: TicketResult['estado']): string {
    const labels: Record<TicketResult['estado'], string> = {
      pendiente: 'Pendiente',
      aprobado:  'Validado',
      rechazado: 'Rechazado',
      ganador:   '¡Ganador!',
    };
    return labels[estado];
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') this.consultar();
  }
}
