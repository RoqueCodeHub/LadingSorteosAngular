import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsultaTicketComponent } from './consulta-ticket';

@Component({
  selector: 'app-consulta-ticket-page',
  standalone: true,
  imports: [RouterLink, ConsultaTicketComponent],
  templateUrl: './consulta-ticket-page.html',
  styleUrl: './consulta-ticket-page.css',
})
export class ConsultaTicketPage {}
