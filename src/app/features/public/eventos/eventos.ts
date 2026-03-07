import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Evento {
  id: number;
  titulo: string;
  imagen: string;
  categoria: string;
  fecha: string;
  precioTicket: number;
  ticketsDisponibles: number;
  ticketsTotal: number;
  estado: 'activo' | 'agotado' | 'proximo';
}

@Component({
  selector: 'app-eventos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './eventos.html',
  styleUrl: './eventos.css',
})
export class EventosComponent {

  eventos: Evento[] = [
    {
      id: 1,
      titulo: 'Sorteo Gran Premio — Auto del Año',
      imagen: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80',
      categoria: 'Autos',
      fecha: '08 Mar 2026',
      precioTicket: 25,
      ticketsDisponibles: 3760,
      ticketsTotal: 5000,
      estado: 'activo',
    },
    {
      id: 2,
      titulo: 'Sorteo Viaje a Europa — Todo Incluido',
      imagen: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80',
      categoria: 'Viajes',
      fecha: '15 Mar 2026',
      precioTicket: 15,
      ticketsDisponibles: 1200,
      ticketsTotal: 3000,
      estado: 'activo',
    },
    {
      id: 3,
      titulo: 'Sorteo Casa de Playa — Miraflores',
      imagen: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80',
      categoria: 'Inmuebles',
      fecha: '22 Mar 2026',
      precioTicket: 50,
      ticketsDisponibles: 0,
      ticketsTotal: 2000,
      estado: 'agotado',
    },
    {
      id: 4,
      titulo: 'Sorteo Moto Sport — Edición Limitada',
      imagen: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80',
      categoria: 'Motos',
      fecha: '01 Abr 2026',
      precioTicket: 20,
      ticketsDisponibles: 4500,
      ticketsTotal: 5000,
      estado: 'proximo',
    },
    {
      id: 5,
      titulo: 'Sorteo iPhone 16 Pro + MacBook',
      imagen: 'https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=800&q=80',
      categoria: 'Tecnología',
      fecha: '10 Abr 2026',
      precioTicket: 10,
      ticketsDisponibles: 2800,
      ticketsTotal: 4000,
      estado: 'proximo',
    },
    {
      id: 6,
      titulo: 'Sorteo Fondo de Inversión — S/ 100,000',
      imagen: 'https://images.unsplash.com/photo-1579621970795-87facc2f976d?w=800&q=80',
      categoria: 'Dinero',
      fecha: '20 Abr 2026',
      precioTicket: 30,
      ticketsDisponibles: 3100,
      ticketsTotal: 5000,
      estado: 'activo',
    },
  ];

  porcentaje(e: Evento): number {
    return Math.round(((e.ticketsTotal - e.ticketsDisponibles) / e.ticketsTotal) * 100);
  }

  trackById(_: number, e: Evento): number {
    return e.id;
  }
}
