import { Component } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-bandeja',
  imports: [FormsModule, CommonModule],
  templateUrl: './bandeja.html',
  styleUrl: './bandeja.css',
})
export class Bandeja {
  id!: number;
  sorteo_id!: number;
  sorteo_title!: string | null;
  usuario_id!: number;
  nombres!: string | null;
  documento!: string | null;
  correo!: string | null;
  celular!: string | null;
  cantidad_tickets!: number;
  total!: number;
  estado!: 'pendiente' | 'validado' | 'rechazado';
  metodo_pago!: string | null;
  estado_pago!: string | null;
  comprobante!: string | null;
  fecha!: string | null;
  tickets?: string[];
}
