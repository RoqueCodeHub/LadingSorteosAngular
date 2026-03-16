import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {

  readonly currentYear = new Date().getFullYear();

  socials = [
    { nombre: 'Instagram',  url: 'https://www.instagram.com/immuganaya/' },
    { nombre: 'Facebook',   url: 'https://www.facebook.com/immuganaya' },
    { nombre: 'TikTok',     url: 'https://www.tiktok.com/@immuganaconmigoya' },
    { nombre: 'YouTube',    url: 'https://www.youtube.com/channel/UCFdTX0cU5lwRdCIZ3Wcvv7w' },
    { nombre: 'WhatsApp',   url: 'https://chat.whatsapp.com/Bp83PR22nh3JcsGg9V2zMq' },
    { nombre: 'Twitter / X', url: 'https://x.com' },
  ];

  pagos = ['Yape', 'Plin', 'Transferencias'];

  links = [
    { label: 'Términos',   url: '#' },
    { label: 'Privacidad', url: '#' },
    { label: 'Soporte',    url: '#' },
  ];
}
