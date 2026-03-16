import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CountdownComponent } from '../countdown/countdown';
import { EventosComponent } from '../eventos/eventos';
import { ConsultaTicketComponent } from '../consulta-ticket/consulta-ticket';
import { GanadoresComponent } from '../ganadores/ganadores';
import { SponsorsComponent } from '../sponsors/sponsors';
import { RedesSocialesComponent } from '../redes-sociales/redes-sociales';
interface SlideItem {
  image: string;
  title: string;
  subtitle: string;
}

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink, CountdownComponent, EventosComponent, ConsultaTicketComponent, GanadoresComponent, RedesSocialesComponent],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent implements OnInit, OnDestroy {
  currentSlide = signal(0);
  private sliderInterval: ReturnType<typeof setInterval> | null = null;

  slides: SlideItem[] = [
    {
      image: 'assets/img/iphone.png',
      title: 'Gran Sorteo de Iphone 17 y Dinero en Efectivo',
      subtitle: 'premios desde S/ 50.00 soles por ¡EVENTO!.',
    },
    {
      image: 'assets/img/navi1.png',
      title: 'Gran sorteo de Motos, Dinero y más',
      subtitle: 'Mas de 20 Premios por evento.',
    },
    {
      image: 'assets/img/soluto.png',
      title: 'Pronto, Sorteo de Autos',
      subtitle: 'Autos y mas de 50 Premios en Efectivo y más.',
    },
  ];

  ngOnInit(): void {
    this.startSlider();
  }

  ngOnDestroy(): void {
    this.stopSlider();
  }

  startSlider(): void {
    this.sliderInterval = setInterval(() => {
      this.currentSlide.update(v => (v + 1) % this.slides.length);
    }, 4000);
  }

  stopSlider(): void {
    if (this.sliderInterval) {
      clearInterval(this.sliderInterval);
      this.sliderInterval = null;
    }
  }

  goToSlide(index: number): void {
    this.currentSlide.set(index);
    this.stopSlider();
    this.startSlider();
  }

  scrollToEventos(): void {
    const el = document.getElementById('seccion-eventos');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
