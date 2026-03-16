import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface CountdownValue {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface SorteoApi {
  id: number;
  title: string;
  total_tickets: number;
  sold_tickets?: number;
  draw_date: string;
  status: string;
}

@Component({
  selector: 'app-countdown',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './countdown.html',
  styleUrl: './countdown.css',
})
export class CountdownComponent implements OnInit, OnDestroy {

  private http = inject(HttpClient);

  countdown     = signal<CountdownValue>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  sorteoNombre  = signal('SORTEO PRINCIPAL');
  ticketsMeta   = signal(0);
  ticketsVendidos = signal(0);
  cargado       = signal(false);

  private targetDate: Date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  private countdownInterval: ReturnType<typeof setInterval> | null = null;

  get ticketsPorcentaje(): number {
    const meta = this.ticketsMeta();
    if (meta === 0) return 0;
    return Math.min(100, Math.round((this.ticketsVendidos() / meta) * 100));
  }

  get ticketsFaltantes(): number {
    return Math.max(0, this.ticketsMeta() - this.ticketsVendidos());
  }

  ngOnInit(): void {
    this.cargarSorteoActivo();
    this.updateCountdown();
    this.countdownInterval = setInterval(() => this.updateCountdown(), 1000);
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  }

  private cargarSorteoActivo(): void {
    this.http
      .get<{ data: SorteoApi[] } | SorteoApi[]>(`${environment.apiUrl}/raffles`)
      .subscribe({
        next: (res) => {
          const lista: SorteoApi[] = Array.isArray(res)
            ? res
            : ((res as { data: SorteoApi[] }).data ?? []);

          // Prioridad: activo → pendiente → primero de la lista
          const sorteo =
            lista.find(s => s.status === 'active') ??
            lista.find(s => s.status === 'pending') ??
            lista[0];

          if (!sorteo) return;

          this.sorteoNombre.set(sorteo.title);
          this.ticketsMeta.set(sorteo.total_tickets);
          this.ticketsVendidos.set(sorteo.sold_tickets ?? 0);
          this.targetDate = new Date(sorteo.draw_date.replace(' ', 'T'));
          this.cargado.set(true);
          this.updateCountdown();
        },
        error: () => { this.cargado.set(true); }
      });
  }

  private updateCountdown(): void {
    const diff = Math.max(0, this.targetDate.getTime() - Date.now());
    this.countdown.set({
      days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours:   Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000),
    });
  }

  pad(n: number): string {
    return n.toString().padStart(2, '0');
  }
}
