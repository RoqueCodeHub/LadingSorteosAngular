import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

export interface TicketResult {
  codigo: string;
  sorteo: string;
  estado: 'pendiente' | 'aprobado' | 'rechazado' | 'ganador';
  fecha: string;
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
  isLoading  = signal(false);
  errorMsg   = signal<string | null>(null);
  tickets    = signal<TicketResult[]>([]);
  buscado    = signal(false);

  constructor(private http: HttpClient) {}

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
      .get<TicketResult[]>(`${environment.apiUrl}/consulta-ticket`, {
        params: { documento: doc },
      })
      .subscribe({
        next: (data) => {
          this.isLoading.set(false);
          this.buscado.set(true);
          this.tickets.set(data);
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

  estadoLabel(estado: TicketResult['estado']): string {
    const labels: Record<TicketResult['estado'], string> = {
      pendiente: 'Pendiente',
      aprobado:  'Aprobado',
      rechazado: 'Rechazado',
      ganador:   '¡Ganador!',
    };
    return labels[estado];
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') this.consultar();
  }
}
