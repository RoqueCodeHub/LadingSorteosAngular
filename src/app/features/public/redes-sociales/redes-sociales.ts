import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface RedSocial {
  id: number;
  plataforma: string;
  handle: string;
  seguidores: string;
  descripcion: string;
  url: string;
  colorFrom: string;
  colorTo: string;
}

@Component({
  selector: 'app-redes-sociales',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './redes-sociales.html',
  styleUrl: './redes-sociales.css',
})
export class RedesSocialesComponent {

  redes: RedSocial[] = [
    {
      id: 1,
      plataforma: 'Instagram',
      handle: '@immusorteos',
      seguidores: '45.2K',
      descripcion: 'Fotos de premios, ganadores y sorteos en vivo.',
      url: 'https://www.instagram.com/immuganaya/',
      colorFrom: '#833ab4',
      colorTo: '#fd1d1d',
    },
    {
      id: 2,
      plataforma: 'Facebook',
      handle: 'IMMU Sorteos',
      seguidores: '120K',
      descripcion: 'Comunidad oficial. Resultados y transmisiones en directo.',
      url: 'https://www.facebook.com/immuganaya',
      colorFrom: '#1877f2',
      colorTo: '#0d5dbf',
    },
    {
      id: 3,
      plataforma: 'TikTok',
      handle: '@immusorteos',
      seguidores: '28.5K',
      descripcion: 'Videos cortos de sorteos y reacciones de ganadores.',
      url: 'https://www.tiktok.com/@immuganaconmigoya',
      colorFrom: '#010101',
      colorTo: '#69c9d0',
    },
    {
      id: 4,
      plataforma: 'YouTube',
      handle: 'IMMU Sorteos Oficial',
      seguidores: '12.8K',
      descripcion: 'Sorteos en vivo y grabaciones completas de cada evento.',
      url: 'https://www.youtube.com/channel/UCFdTX0cU5lwRdCIZ3Wcvv7w',
      colorFrom: '#ff0000',
      colorTo: '#cc0000',
    },
    {
      id: 5,
      plataforma: 'WhatsApp',
      handle: '+51 987 654 321',
      seguidores: '5,200 miembros',
      descripcion: 'Grupo oficial para notificaciones y atención al cliente.',
      url: 'https://chat.whatsapp.com/Bp83PR22nh3JcsGg9V2zMq',
      colorFrom: '#25d366',
      colorTo: '#128c7e',
    },
    {
      id: 6,
      plataforma: 'Twitter / X',
      handle: '@immusorteos',
      seguidores: '9.4K',
      descripcion: 'Noticias en tiempo real y anuncios de nuevos sorteos.',
      url: 'https://x.com',
      colorFrom: '#14171a',
      colorTo: '#657786',
    },
  ];
}
