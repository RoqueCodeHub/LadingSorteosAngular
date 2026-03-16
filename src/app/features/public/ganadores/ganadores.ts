import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ViewChild, ElementRef, HostListener,
  signal, inject, PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface GanadorApi {
  id: number;
  // Campos que devuelve el backend público
  ganador_nombre?: string;
  premio?: string;
  sorteo_title?: string;
  imagen?: string;
  draw_date?: string;
  // Campos legacy / alternativos
  name?: string;
  prize?: string;
  raffle?: { title: string };
  raffle_title?: string;
  ticket_number?: string;
  photo_url?: string;
}

export interface Ganador {
  id: number;
  nombre: string;
  premio: string;
  sorteo: string;
  fecha: string;
  avatar: string;
}

@Component({
  selector: 'app-ganadores',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ganadores.html',
  styleUrl: './ganadores.css',
})
export class GanadoresComponent implements OnInit, OnDestroy, AfterViewInit {

  private readonly platformId = inject(PLATFORM_ID);
  private readonly http       = inject(HttpClient);

  @ViewChild('sliderWrapper') wrapperRef!: ElementRef<HTMLDivElement>;

  readonly GAP = 24;

  currentIndex = signal(0);
  cardWidth    = signal(0);
  visibleCount = signal(3);

  private autoInterval: ReturnType<typeof setInterval> | null = null;

  ganadores: Ganador[] = [];

  get maxIndex(): number {
    return Math.max(0, this.ganadores.length - this.visibleCount());
  }

  get trackStyle(): { transform: string; transition: string } {
    const offset = this.currentIndex() * (this.cardWidth() + this.GAP);
    return {
      transform:  `translateX(-${offset}px)`,
      transition: 'transform 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
    };
  }

  get dots(): number[] {
    return Array.from({ length: this.maxIndex + 1 }, (_, i) => i);
  }

  ngOnInit(): void {
    this.cargarGanadores();
    this.startAutoSlide();
  }

  ngAfterViewInit(): void {
    this.updateDimensions();
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }

  private cargarGanadores(): void {
    this.http
      .get<{ data: GanadorApi[] } | GanadorApi[]>(`${environment.apiUrl}/ganadores`)
      .subscribe({
        next: (res) => {
          const list: GanadorApi[] = Array.isArray(res)
            ? res
            : ((res as { data: GanadorApi[] }).data ?? []);
          this.ganadores = list.map(g => this.mapear(g));
          this.updateDimensions();
        },
        error: () => {}
      });
  }

  private mapear(g: GanadorApi): Ganador {
    return {
      id:     g.id,
      nombre: g.ganador_nombre ?? g.name ?? '',
      premio: g.premio ?? g.prize ?? '',
      sorteo: g.sorteo_title ?? g.raffle?.title ?? g.raffle_title ?? '',
      fecha:  this.formatDate(g.draw_date ?? ''),
      avatar: this.storageUrl(g.imagen ?? g.photo_url ?? ''),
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

  @HostListener('window:resize')
  onResize(): void {
    this.updateDimensions();
  }

  private updateDimensions(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const wrapper = this.wrapperRef?.nativeElement;
    if (!wrapper) return;

    const w       = wrapper.clientWidth;
    const visible = w >= 1024 ? 3 : w >= 640 ? 2 : 1;
    this.visibleCount.set(visible);
    this.cardWidth.set((w - this.GAP * (visible - 1)) / visible);

    if (this.currentIndex() > this.maxIndex) {
      this.currentIndex.set(this.maxIndex);
    }
  }

  prev(): void {
    this.currentIndex.update(i => Math.max(0, i - 1));
    this.resetAutoSlide();
  }

  next(): void {
    this.currentIndex.update(i => (i >= this.maxIndex ? 0 : i + 1));
  }

  goTo(index: number): void {
    this.currentIndex.set(index);
    this.resetAutoSlide();
  }

  private startAutoSlide(): void {
    this.autoInterval = setInterval(() => this.next(), 5000);
  }

  private stopAutoSlide(): void {
    if (this.autoInterval) {
      clearInterval(this.autoInterval);
      this.autoInterval = null;
    }
  }

  private resetAutoSlide(): void {
    this.stopAutoSlide();
    this.startAutoSlide();
  }
}
