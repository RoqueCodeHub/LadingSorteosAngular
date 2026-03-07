import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ViewChild, ElementRef, HostListener,
  signal, inject, PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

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

  @ViewChild('sliderWrapper') wrapperRef!: ElementRef<HTMLDivElement>;

  readonly GAP = 24; // px entre cards

  currentIndex = signal(0);
  cardWidth    = signal(0);
  visibleCount = signal(3);

  private autoInterval: ReturnType<typeof setInterval> | null = null;

  ganadores: Ganador[] = [
    {
      id: 1,
      nombre: 'María G.',
      premio: 'Auto Toyota Corolla 2024',
      sorteo: 'Gran Premio Automovilístico',
      fecha: '12 Ene 2026',
      avatar: 'https://i.pravatar.cc/150?img=47',
    },
    {
      id: 2,
      nombre: 'Carlos M.',
      premio: 'Viaje a Europa (2 personas)',
      sorteo: 'Sorteo Viajes Internacionales',
      fecha: '05 Ene 2026',
      avatar: 'https://i.pravatar.cc/150?img=12',
    },
    {
      id: 3,
      nombre: 'Ana R.',
      premio: 'S/ 50,000 en efectivo',
      sorteo: 'Sorteo Fondo de Inversión',
      fecha: '28 Dic 2025',
      avatar: 'https://i.pravatar.cc/150?img=32',
    },
    {
      id: 4,
      nombre: 'Luis P.',
      premio: 'iPhone 16 Pro Max + AirPods',
      sorteo: 'Sorteo Tech Premium',
      fecha: '20 Dic 2025',
      avatar: 'https://i.pravatar.cc/150?img=67',
    },
    {
      id: 5,
      nombre: 'Rosa T.',
      premio: 'Departamento en Miraflores',
      sorteo: 'Gran Sorteo Inmobiliario',
      fecha: '15 Dic 2025',
      avatar: 'https://i.pravatar.cc/150?img=44',
    },
    {
      id: 6,
      nombre: 'Jorge V.',
      premio: 'Moto Honda CBR 600',
      sorteo: 'Sorteo Sport Edition',
      fecha: '01 Dic 2025',
      avatar: 'https://i.pravatar.cc/150?img=52',
    },
  ];

  // ── Computed ──────────────────────────────────────────────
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

  // ── Lifecycle ─────────────────────────────────────────────
  ngOnInit(): void {
    this.startAutoSlide();
  }

  ngAfterViewInit(): void {
    this.updateDimensions();
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }

  // ── Resize ────────────────────────────────────────────────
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

  // ── Navegación ────────────────────────────────────────────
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

  // ── Auto slide ────────────────────────────────────────────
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
